# Teddy Mug practice datasets

Practice data for **Data Engineering from Zero**. Teddy Mug is Daisy's coffee shop, and these files are its data.
Everything is made up: the people are fake and every email uses the reserved `example.com/.org/.net` domains.
`generate.py` builds the files with a fixed seed (42), so every run gives the same data.

| File | Module | What's inside |
| --- | --- | --- |
| `02_spreadsheet_days.csv` | 1 | Daisy's 25-row giant spreadsheet from before Dot: customer details repeated on every row, a $45 latte typo (row 8), "st louis" typed differently (row 13) and a name in capitals (row 19) |
| `01_teddymug.sql` | 2–7 | The clean database. Run it in Postgres, PGlite or DuckDB |
| `clean_csv/` | 1, 8 | The same four tables as CSV files |
| `03_delivery_app_orders.csv` | 6 | 64 messy rows from a third shop's delivery app: mixed case and extra spaces, "Cafe Mocha" vs "café mocha", 3 date formats and time zones, `$` in some prices, blank emails, 3 missing quantities and 4 duplicate rows |
| `04_online_orders.json` | 8 | 15 nested web orders, each with a customer object, an items array and an optional promo code |
| `daily_orders/` | 8–9 | One CSV per day for Nov 24–30, 2026, the way a nightly export lands |

## Schema

```sql
stores(store_id, store_name, city, opened_on)
customers(customer_id, name, email, city, signup_date)
products(product_id, name, category, price NUMERIC(5,2))
orders(order_id, customer_id, product_id, store_id, quantity, order_date)
```

- **Size:** 2 stores, 40 customers, 10 products and 333 orders (Oct 1 – Nov 30, 2026).
- **Stores:** Teddy Mug Downtown (St. Louis, opened 2026-01-05) and Teddy Mug Riverside (St. Charles, opened 2026-09-01).
- **Menu:** Espresso $3.00, Americano $3.25, Latte $4.50, Cappuccino $4.25, Mocha $4.75, Cold Brew $3.75,
  Green Tea $2.75, Chai Latte $4.00, Blueberry Muffin $3.10, Croissant $3.50. Every price is different, so "top 3"
  has one answer.

## Built-in teaching moments

- 5 customers have no email (NULL): customers 5, 12, 19, 27 and 33.
- 3 customers have never ordered: 38–40 (Marco Bianchi, Nina Ross, Lena Fischer). They signed up in late
  November, which makes them perfect for a LEFT JOIN.
- Revenue: Downtown $1,101.70, Riverside $773.60.
- Clean data uses plain ASCII names (no accents or apostrophes). Messy names appear only in the delivery-app file.
