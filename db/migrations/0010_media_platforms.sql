-- Videos from any platform, not only YouTube. Additive, so the previous version of the site keeps working.
-- YouTube videos still use youtube_id; every other platform stores the video's address in video_url.
alter table media_items
  alter column youtube_id drop not null,
  add column platform text not null default 'youtube'
    check (platform in ('youtube', 'tiktok', 'instagram', 'facebook', 'x', 'other')),
  add column video_url text check (video_url ~ '^https://' and char_length(video_url) <= 2000),
  add column is_vertical boolean not null default false, -- reels, shorts and TikTok videos
  add constraint media_items_video_source check (
    (platform = 'youtube' and youtube_id is not null and video_url is null)
    or (platform <> 'youtube' and youtube_id is null and video_url is not null)
  );
