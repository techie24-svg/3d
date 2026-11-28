-- Placeholder products so the site has something to show.
-- Prices and max lengths are placeholders: edit them in /admin/products.
insert into products (slug, name, category, description, base_price_inr, max_length, text_zone, allows_image, image_zone)
values
  ('name-keychain', 'Name Keychain', 'Keychains', 'A name keychain in two colors.', 149, 12,
   '{"x":12,"y":35,"w":76,"h":30}', false, null),
  ('photo-keychain', 'Photo Keychain', 'Keychains', 'Your photo on top, a name below.', 199, 10,
   '{"x":10,"y":65,"w":80,"h":25}', true, '{"x":20,"y":8,"w":60,"h":50}'),
  ('name-desk-plate', 'Name Desk Plate', 'Desk & Decor', 'A name plate for a desk or shelf.', 399, 20,
   '{"x":10,"y":35,"w":80,"h":30}', false, null)
on conflict (slug) do nothing;
