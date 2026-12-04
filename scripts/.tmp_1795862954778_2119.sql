
    SELECT count(*) as total, 
           count(*) FILTER (WHERE is_active = true) as active,
           count(*) FILTER (WHERE listing_verified = true) as verified
    FROM public.jobs;
  