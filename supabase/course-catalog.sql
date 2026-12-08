-- Applied through Supabase migration expand_application_course_catalog.
alter table public.laa_applications drop constraint laa_applications_program_check;
alter table public.laa_applications add constraint laa_applications_program_check check (program in ('Դեռ չեմ կողմնորոշվել','Անգլերենի հիմքեր','Անգլերենի զարգացում','Մասնագիտական անգլերեն','SMM սկսնակների համար','Ֆինանսներ','Բիզնեսի զարգացում'));
alter table public.laa_applications drop constraint laa_applications_lesson_format_check;
alter table public.laa_applications add constraint laa_applications_lesson_format_check check (lesson_format in ('Անհատական','Խմբային','Դեռ չեմ որոշել','Ինքնուրույն ուսուցում'));