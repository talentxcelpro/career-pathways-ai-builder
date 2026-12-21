export function resolveCoverBannerUrl(profile?: any): string {
  return (
    profile?.cover_image_url ||
    profile?.banner_url ||
    profile?.banner_picture_url ||
    ''
  );
}

export function resolveAvatarUrl(profile?: any, user?: any): string {
  return (
    profile?.profile_picture_url ||
    profile?.profile_photo_url ||
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    ''
  );
}
