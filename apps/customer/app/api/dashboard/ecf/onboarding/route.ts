import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getAdminDb } from '@mesero/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

function fileExtension(mimeType: string): string {
  switch (mimeType) {
    case 'application/pdf': return 'pdf';
    case 'image/jpeg': return 'jpg';
    case 'image/png': return 'png';
    default: return 'bin';
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 403 });
  }

  // Only OWNER or MANAGER can onboard e-CF
  if (tenant.role !== 'OWNER' && tenant.role !== 'MANAGER' && tenant.role !== 'MESERO_STAFF') {
    return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Formato de datos invalido' }, { status: 400 });
  }

  // Extract text fields
  const businessName = formData.get('businessName') as string | null;
  const rnc = formData.get('rnc') as string | null;
  const fiscalAddress = formData.get('fiscalAddress') as string | null;
  const contributorType = formData.get('contributorType') as string | null;
  const ecfTypesRaw = formData.get('ecfTypes') as string | null;
  const legalRepName = formData.get('legalRepName') as string | null;
  const legalRepCedula = formData.get('legalRepCedula') as string | null;
  const legalRepPosition = formData.get('legalRepPosition') as string | null;
  const taxRepSameAsLegal = formData.get('taxRepSameAsLegal') === 'true';

  // Validate required text fields
  const missing: string[] = [];
  if (!businessName?.trim()) missing.push('businessName');
  if (!rnc?.trim()) missing.push('rnc');
  if (!fiscalAddress?.trim()) missing.push('fiscalAddress');
  if (!contributorType?.trim()) missing.push('contributorType');
  if (!ecfTypesRaw?.trim()) missing.push('ecfTypes');
  if (!legalRepName?.trim()) missing.push('legalRepName');
  if (!legalRepCedula?.trim()) missing.push('legalRepCedula');
  if (!legalRepPosition?.trim()) missing.push('legalRepPosition');

  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Campos requeridos faltantes: ${missing.join(', ')}` },
      { status: 400 },
    );
  }

  // Parse ecfTypes
  let ecfTypes: string[];
  try {
    ecfTypes = JSON.parse(ecfTypesRaw!) as string[];
    if (!Array.isArray(ecfTypes) || ecfTypes.length === 0) {
      return NextResponse.json({ error: 'Selecciona al menos un tipo de e-CF' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'ecfTypes invalido' }, { status: 400 });
  }

  // Validate RNC format (9-11 digits)
  const rncDigits = rnc!.replace(/\D/g, '');
  if (rncDigits.length < 9 || rncDigits.length > 11) {
    return NextResponse.json({ error: 'RNC debe tener 9-11 digitos' }, { status: 400 });
  }

  // Validate files
  const registroMercantil = formData.get('registroMercantil') as File | null;
  const cedulaCopy = formData.get('cedulaCopy') as File | null;

  if (!registroMercantil || !(registroMercantil instanceof File) || registroMercantil.size === 0) {
    return NextResponse.json({ error: 'Registro Mercantil es requerido' }, { status: 400 });
  }
  if (!cedulaCopy || !(cedulaCopy instanceof File) || cedulaCopy.size === 0) {
    return NextResponse.json({ error: 'Copia cedula es requerida' }, { status: 400 });
  }

  for (const [name, file] of [['registroMercantil', registroMercantil], ['cedulaCopy', cedulaCopy]] as const) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: `${name} excede 10 MB` }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: `${name}: solo PDF, JPG o PNG` }, { status: 400 });
    }
  }

  // Tax rep data
  const taxRepData = taxRepSameAsLegal
    ? { sameAsLegal: true }
    : {
        sameAsLegal: false,
        taxRepName: (formData.get('taxRepName') as string)?.trim() || '',
        taxRepEmail: (formData.get('taxRepEmail') as string)?.trim() || '',
        taxRepPhone: (formData.get('taxRepPhone') as string)?.trim() || '',
        taxRepMobile: (formData.get('taxRepMobile') as string)?.trim() || '',
        taxRepAddress: (formData.get('taxRepAddress') as string)?.trim() || '',
      };

  if (!taxRepSameAsLegal) {
    const trMissing: string[] = [];
    if (!taxRepData.taxRepName) trMissing.push('taxRepName');
    if (!taxRepData.taxRepEmail) trMissing.push('taxRepEmail');
    if (!taxRepData.taxRepPhone) trMissing.push('taxRepPhone');
    if (!taxRepData.taxRepMobile) trMissing.push('taxRepMobile');
    if (!taxRepData.taxRepAddress) trMissing.push('taxRepAddress');
    if (trMissing.length > 0) {
      return NextResponse.json(
        { error: `Campos del representante tributario faltantes: ${trMissing.join(', ')}` },
        { status: 400 },
      );
    }
  }

  // Upload files
  let registroMercantilUrl: string;
  let cedulaCopyUrl: string;

  try {
    const rmExt = fileExtension(registroMercantil.type);
    const ccExt = fileExtension(cedulaCopy.type);

    if (process.env.SPACES_BUCKET) {
      // TODO: implement DO Spaces upload when credentials are available
      // For now, fall through to local storage
      console.warn('[ecf-onboarding] SPACES_BUCKET is set but DO Spaces upload not yet implemented. Using local storage.');
    }

    // Local file storage fallback
    const uploadDir = path.join('/tmp', 'ecf-docs', tenant.tenantId);
    await mkdir(uploadDir, { recursive: true });

    const rmPath = path.join(uploadDir, `registro-mercantil.${rmExt}`);
    const ccPath = path.join(uploadDir, `cedula.${ccExt}`);

    const rmBuffer = Buffer.from(await registroMercantil.arrayBuffer());
    const ccBuffer = Buffer.from(await cedulaCopy.arrayBuffer());

    await writeFile(rmPath, rmBuffer);
    await writeFile(ccPath, ccBuffer);

    registroMercantilUrl = rmPath;
    cedulaCopyUrl = ccPath;

    if (!process.env.SPACES_BUCKET) {
      console.warn(`[ecf-onboarding] Files saved locally to ${uploadDir}. Configure SPACES_BUCKET for production.`);
    }
  } catch (err) {
    console.error('[ecf-onboarding] File upload error:', err);
    return NextResponse.json({ error: 'Error al guardar documentos' }, { status: 500 });
  }

  // Build onboarding data JSON
  const onboardingData = {
    businessName: businessName!.trim(),
    rnc: rnc!.trim(),
    fiscalAddress: fiscalAddress!.trim(),
    contributorType,
    ecfTypes,
    legalRep: {
      name: legalRepName!.trim(),
      cedula: legalRepCedula!.trim(),
      position: legalRepPosition!.trim(),
    },
    taxRep: taxRepData,
    documents: {
      registroMercantilUrl,
      cedulaCopyUrl,
    },
    submittedAt: new Date().toISOString(),
    submittedBy: session.user.id,
  };

  // Save to tenant
  try {
    const admin = getAdminDb();
    await admin.tenant.update({
      where: { id: tenant.tenantId },
      data: {
        ecfStatus: 'PENDING_PAYMENT',
        ecfRnc: rnc!.trim(),
        ecfBusinessName: businessName!.trim(),
        ecfOnboardingData: onboardingData,
      },
    });
  } catch (err) {
    console.error('[ecf-onboarding] DB update error:', err);
    return NextResponse.json({ error: 'Error al guardar datos' }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    redirectTo: '/dashboard/ecf/status',
  });
}
