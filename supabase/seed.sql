insert into customers (company_name, contact_name, email, phone, address, gst_number) values
('Save On Labour Concrete Demo Client', 'Steve', 'steve@example.com', '780-000-0000', 'Edmonton, AB', 'GST-DEMO-001')
on conflict do nothing;
