# Price watch

Watches competitor prices for each **GTIN**
and flags a change above the *cap*.
See [the feed format](https://nottlab.org/theme).

## Setup

1. Install the package.
2. Set `PRICE_CAP`, for example `0.15`.
3. Run the first check:

```sh
radar check --feed ./feed.csv --cap 0.15
```

> A check only reads the feed.

| Column | Type   | Note        |
| ------ | ------ | ----------- |
| gtin   | string | 8–14 digits |
| price  | number | gross       |
