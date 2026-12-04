
    SELECT tablename, policyname, cmd, roles, qual, with_check
    FROM pg_policies
    WHERE tablename = 'user_roles';
  