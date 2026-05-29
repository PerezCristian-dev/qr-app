/**
 * Base HTML email template for Mesero transactional emails.
 * Inline styles only — email clients strip <style> tags.
 */
export function emailLayout(content: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mesero</title>
</head>
<body style="margin:0;padding:0;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,'Inter',system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F7;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#0A0A0A;border-radius:16px;padding:10px;vertical-align:middle;">
                    <!-- QR mark SVG inline -->
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 77 77" width="32" height="32" fill="#ffffff">
                      <rect x="0"  y="0"  width="7" height="7"/><rect x="7"  y="0"  width="7" height="7"/>
                      <rect x="14" y="0"  width="7" height="7"/><rect x="21" y="0"  width="7" height="7"/>
                      <rect x="28" y="0"  width="7" height="7"/><rect x="42" y="0"  width="7" height="7"/>
                      <rect x="49" y="0"  width="7" height="7"/><rect x="56" y="0"  width="7" height="7"/>
                      <rect x="63" y="0"  width="7" height="7"/><rect x="70" y="0"  width="7" height="7"/>
                      <rect x="0"  y="7"  width="7" height="7"/><rect x="28" y="7"  width="7" height="7"/>
                      <rect x="42" y="7"  width="7" height="7"/><rect x="70" y="7"  width="7" height="7"/>
                      <rect x="0"  y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
                      <rect x="28" y="14" width="7" height="7"/><rect x="42" y="14" width="7" height="7"/>
                      <rect x="56" y="14" width="7" height="7"/><rect x="70" y="14" width="7" height="7"/>
                      <rect x="0"  y="21" width="7" height="7"/><rect x="28" y="21" width="7" height="7"/>
                      <rect x="42" y="21" width="7" height="7"/><rect x="70" y="21" width="7" height="7"/>
                      <rect x="0"  y="28" width="7" height="7"/><rect x="7"  y="28" width="7" height="7"/>
                      <rect x="14" y="28" width="7" height="7"/><rect x="21" y="28" width="7" height="7"/>
                      <rect x="28" y="28" width="7" height="7"/><rect x="42" y="28" width="7" height="7"/>
                      <rect x="49" y="28" width="7" height="7"/><rect x="56" y="28" width="7" height="7"/>
                      <rect x="63" y="28" width="7" height="7"/><rect x="70" y="28" width="7" height="7"/>
                      <rect x="28" y="35" width="7" height="7"/>
                      <rect x="0"  y="42" width="7" height="7"/><rect x="7"  y="42" width="7" height="7"/>
                      <rect x="14" y="42" width="7" height="7"/><rect x="21" y="42" width="7" height="7"/>
                      <rect x="28" y="42" width="7" height="7"/><rect x="42" y="42" width="7" height="7"/>
                      <rect x="56" y="42" width="7" height="7"/><rect x="70" y="42" width="7" height="7"/>
                      <rect x="0"  y="49" width="7" height="7"/><rect x="28" y="49" width="7" height="7"/>
                      <rect x="49" y="49" width="7" height="7"/><rect x="63" y="49" width="7" height="7"/>
                      <rect x="0"  y="56" width="7" height="7"/><rect x="14" y="56" width="7" height="7"/>
                      <rect x="28" y="56" width="7" height="7"/><rect x="42" y="56" width="7" height="7"/>
                      <rect x="56" y="56" width="7" height="7"/><rect x="70" y="56" width="7" height="7"/>
                      <rect x="0"  y="63" width="7" height="7"/><rect x="28" y="63" width="7" height="7"/>
                      <rect x="49" y="63" width="7" height="7"/><rect x="63" y="63" width="7" height="7"/>
                      <rect x="70" y="63" width="7" height="7"/>
                      <rect x="0"  y="70" width="7" height="7"/><rect x="7"  y="70" width="7" height="7"/>
                      <rect x="14" y="70" width="7" height="7"/><rect x="21" y="70" width="7" height="7"/>
                      <rect x="28" y="70" width="7" height="7"/><rect x="42" y="70" width="7" height="7"/>
                      <rect x="56" y="70" width="7" height="7"/><rect x="63" y="70" width="7" height="7"/>
                    </svg>
                  </td>
                  <td style="padding-left:10px;vertical-align:middle;">
                    <span style="font-size:20px;font-weight:700;color:#0A0A0A;letter-spacing:-0.3px;">Mesero</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#ffffff;border-radius:20px;padding:40px 36px;box-shadow:0 1px 3px rgba(0,0,0,0.07);">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#9CA3AF;">
                Mesero · Plataforma de pedidos QR para restaurantes
              </p>
              <p style="margin:4px 0 0;font-size:12px;color:#9CA3AF;">
                República Dominicana
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function magicLinkEmail(url: string): string {
  return emailLayout(`
    <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#0A0A0A;letter-spacing:-0.4px;">
      Iniciar sesión
    </h1>
    <p style="margin:0 0 32px;font-size:15px;color:#6B7280;line-height:1.5;">
      Haz clic en el botón para entrar a tu panel de Mesero. El enlace expira en 15 minutos.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <a href="${url}"
             style="display:inline-block;background:#0F8C4A;color:#ffffff;font-size:15px;font-weight:600;
                    text-decoration:none;padding:14px 32px;border-radius:12px;letter-spacing:-0.1px;">
            Entrar a Mesero
          </a>
        </td>
      </tr>
    </table>

    <p style="margin:32px 0 0;font-size:13px;color:#9CA3AF;line-height:1.5;">
      Si no solicitaste este enlace, puedes ignorar este correo. Tu cuenta está segura.
    </p>
    <p style="margin:12px 0 0;font-size:12px;color:#9CA3AF;">
      O copia este enlace en tu navegador:<br/>
      <span style="color:#6B7280;word-break:break-all;">${url}</span>
    </p>
  `);
}
