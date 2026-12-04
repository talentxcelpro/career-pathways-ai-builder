
    SELECT count(*) as count, min(created_at) as earliest, max(created_at) as latest
    FROM admin_activity_log;
  