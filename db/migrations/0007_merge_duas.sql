-- Merge the Quran and Sunnah collections into one page, "أدعية من القرآن والسنة",
-- with one section for each (the items move with their sections).
insert into dhikr_collections (slug, title, description, source_name, source_url, sort_order)
values ('duas', 'أدعية من القرآن والسنة', 'أدعية من القرآن الكريم ومن سنة النبي ﷺ', null, null, 0);

update dhikr_sections s
set collection_id = (select id from dhikr_collections where slug = 'duas'),
    title = case c.slug when 'quran' then 'أدعية من القرآن' else 'أدعية من السنة' end,
    sort_order = case c.slug when 'quran' then 0 else 1 end
from dhikr_collections c
where c.id = s.collection_id and c.slug in ('quran', 'sunnah');

delete from dhikr_collections where slug in ('quran', 'sunnah');
update dhikr_collections set sort_order = 1 where slug = 'ruqyah';
