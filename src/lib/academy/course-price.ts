import { ordinary, steps } from '@/lib/prices/model';
import {
  asking,
  ordinaryView,
  pricesOf,
  viewOf,
  wholeView,
  type PriceView,
} from '@/lib/prices/store';

/** Everything a training's page says about what it costs. */
export interface CoursePrices {
  price: PriceView;
  /** What one place costs from a higher number of places. */
  steps: { from: number; price: PriceView }[];
  /** One price for a whole group, up to a number of people. */
  group: PriceView | null;
  /** Held at the buyer's office. Agreed in writing, never bought by a button. */
  onsite: PriceView | null;
  buyable: boolean;
}

export async function coursePrices(course: number | string): Promise<CoursePrices> {
  const rows = await pricesOf('courses', course);
  const ask = asking();
  const price = ordinaryView(rows, ask);
  const first = ordinary(rows, ask);
  return {
    price,
    steps: steps(rows, ask)
      .filter((row) => row !== first)
      .map((row) => ({ from: row.from, price: viewOf(row) })),
    group: wholeView(rows, 'group', ask),
    onsite: wholeView(rows, 'onsite', ask),
    buyable: price.regular.kind === 'amount',
  };
}
