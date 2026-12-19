"""Stock levels for a shop, read from the warehouse export."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Iterable

LOW_STOCK = 5
SKU = re.compile(r"^[A-Z]{2}-\d{3,6}$")


@dataclass(frozen=True)
class Item:
    sku: str
    on_hand: int = 0
    tags: list[str] = field(default_factory=list)

    @property
    def is_low(self) -> bool:
        return self.on_hand <= LOW_STOCK


class Warehouse:
    def __init__(self, items: Iterable[Item]) -> None:
        self.items = {item.sku: item for item in items if SKU.match(item.sku)}

    @classmethod
    def from_rows(cls, rows: list[dict[str, str]]) -> Warehouse:
        return cls(Item(sku=row["sku"], on_hand=int(row.get("qty", 0))) for row in rows)

    def low(self) -> list[Item]:
        return sorted((i for i in self.items.values() if i.is_low), key=lambda i: i.on_hand)


if __name__ == "__main__":
    house = Warehouse.from_rows([{"sku": "EU-1042", "qty": "3"}, {"sku": "bad"}])
    for item in house.low():
        print(f"{item.sku:>10} {item.on_hand:3d}\t{'reorder' if item.is_low else None}")
