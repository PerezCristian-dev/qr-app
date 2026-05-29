-- Enable RLS on every tenant-scoped table
ALTER TABLE "Restaurant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RestaurantTable" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TableSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MenuCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MenuItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ModifierGroup" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Modifier" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LoyaltyAccount" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NcfRange" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StaffShift" ENABLE ROW LEVEL SECURITY;

-- Create a policy per table that scopes by the session variable
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'Restaurant','RestaurantTable','TableSession','MenuCategory','MenuItem',
      'ModifierGroup','Modifier','Order','OrderItem','Payment',
      'LoyaltyAccount','Review','NcfRange','StaffShift'
    ])
  LOOP
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I FOR ALL TO PUBLIC USING ("tenantId" = current_setting(''app.current_tenant'', true))',
      tbl
    );
  END LOOP;
END
$$;

-- Pidelo-staff role that bypasses RLS for support tooling
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'pidelo_admin') THEN
    CREATE ROLE pidelo_admin BYPASSRLS;
  END IF;
END
$$;
