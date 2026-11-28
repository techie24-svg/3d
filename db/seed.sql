-- Placeholder catalogue so the site has something to show.
-- Names, prices and max lengths are placeholders: edit them in /admin/products.
-- The first statement removes the three products from the very first version.
delete from products
where slug in ('name-keychain', 'photo-keychain', 'name-desk-plate')
  and not exists (select 1 from requests r where r.product_id = products.id);

insert into products (slug, name, category, description, base_price_inr, max_length, shape, badge, audiences, text_zone, allows_image, image_zone)
values
  ('personalised-name-keychain', 'Personalised Name Keychain', 'Keychains',
   'Your name in a bold, glossy two-colour print.', 149, 12, 'keychain', 'Bestseller',
   '{wife,husband,mom,dad,sister,brother,friend,kid}',
   '{"x":14,"y":42,"w":72,"h":32}', false, null),
  ('heart-couple-keychain', 'Heart Couple Keychain', 'Keychains',
   'A heart with your names, made for two.', 179, 10, 'heart', 'Love',
   '{wife,husband,friend}',
   '{"x":26,"y":32,"w":48,"h":26}', false, null),
  ('round-name-tag', 'Round Name Tag', 'Keychains',
   'A round tag for bags, keys and lunch boxes.', 129, 10, 'round', null,
   '{kid,friend,sister,brother}',
   '{"x":20,"y":42,"w":60,"h":22}', false, null),
  ('photo-name-keychain', 'Photo and Name Keychain', 'Keychains',
   'Your favourite photo on top, a name below.', 199, 10, 'keychain', 'New',
   '{wife,husband,mom,dad,sister,brother,friend,kid}',
   '{"x":14,"y":66,"w":72,"h":16}', true, '{"x":22,"y":33,"w":56,"h":30}'),
  ('desk-name-plate', 'Desk Name Plate', 'Desk & Decor',
   'A neat name plate for a desk or shelf.', 399, 20, 'plate', null,
   '{dad,mom,husband,wife,friend,brother,sister}',
   '{"x":12,"y":38,"w":76,"h":24}', false, null),
  ('family-door-nameplate', 'Family Door Name Plate', 'Desk & Decor',
   'Welcome guests with your family name.', 599, 24, 'plate', null,
   '{mom,dad,wife,husband}',
   '{"x":12,"y":38,"w":76,"h":24}', false, null),
  ('name-fridge-magnet', 'Name Fridge Magnet', 'Desk & Decor',
   'A small, colourful magnet with a name.', 99, 12, 'round', null,
   '{kid,friend,mom,sister,brother}',
   '{"x":20,"y":42,"w":60,"h":22}', false, null),
  ('photo-lamp', 'Photo Lamp', 'Lamps & Frames',
   'A glowing lamp with your photo and a message.', 699, 16, 'frame', 'Bestseller',
   '{wife,husband,mom,dad,sister,brother,friend}',
   '{"x":22,"y":72,"w":56,"h":12}', true, '{"x":24,"y":23,"w":52,"h":44}'),
  ('couple-photo-frame', 'Couple Photo Frame', 'Lamps & Frames',
   'A frame for the two of you, with your names.', 549, 18, 'frame', null,
   '{wife,husband,friend}',
   '{"x":22,"y":72,"w":56,"h":12}', true, '{"x":24,"y":23,"w":52,"h":44}'),
  ('kids-name-night-lamp', 'Kids Name Night Lamp', 'Lamps & Frames',
   'A soft night lamp with their name.', 799, 10, 'frame', null,
   '{kid,sister,brother}',
   '{"x":24,"y":28,"w":52,"h":34}', false, null),
  ('milestone-award-plate', 'Milestone Award Plate', 'Awards & Corporate',
   'Celebrate a win with a custom inscription.', 499, 28, 'plate', null,
   '{friend,dad,mom,husband,wife,brother,sister}',
   '{"x":12,"y":38,"w":76,"h":24}', false, null),
  ('custom-cookie-cutter', 'Custom Cookie Cutter', 'Kitchen & Fun',
   'Bake cookies with your own words.', 249, 8, 'heart', null,
   '{kid,mom,sister,friend}',
   '{"x":26,"y":32,"w":48,"h":26}', false, null)
on conflict (slug) do nothing
