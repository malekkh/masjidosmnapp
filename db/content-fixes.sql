-- Corrections to content that is imported from Supabase (ibadah rulings and other imported tables).
-- A migration can't hold these: on the new server migrations run before the import, and the import
-- (and its final --replace re-run) would overwrite them. scripts/import-from-supabase.mjs runs this
-- file at the end of every import, so every statement here must be safe to run again.

-- Taharah, "متى يجب الغُسل وكيفيّته؟": two points, one for when ghusl is required and one for how to do it.
update ibadah_rulings set answer = $answer$يجب عليك الاغتسال عند: نزول المني سواء كنت نائماً (احتلاماً) أو يقظان، أو الجِماع حتى لو لم يحصل إنزال، أو انتهاء الدورة الشهرية (الحيض) أو النفاس للنساء.
كيف تغتسل بطريقة صحيحة ومختصرة: انِو بقلبك الطهارة من الجنابة أو الحدث الأكبر، ثم اغسل مكان الأذى (الفرج) جيداً بيد اليسرى، ثم توضأ وضوءاً كاملاً مثل وضوء الصلاة (ويجوز تأخير غسل القدمين لنهاية الغسل)، ثم اغسل رأسك بالماء ثلاث مرات حتى يصل لأصول الشعر، ثم عمّم باقي جسدك بالماء (ابدأ بالجانب الأيمن ثم الأيسر) وتأكد أن الماء وصل لكل جزء من جسمك.$answer$,
  updated_at = now()
where id = '7b596c75-81fb-4a88-b387-c414fdb4d14d'
  and answer not like 'يجب عليك الاغتسال عند: نزول المني سواء%كيف تغتسل بطريقة صحيحة ومختصرة: انِو%';
