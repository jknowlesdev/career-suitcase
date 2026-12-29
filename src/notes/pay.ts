// What every kind that records pay shares: a figure, the period one figure covers, and how a range must read.
import { z } from 'zod';
import type { Breach, RuleInput } from './note-kind.ts';

/** One end of a pay range, in USD; blank when not stated. */
export const PayFigure = z.number().nullable();

/** What every pay figure on a Note covers, so an hourly rate never reads as a salary; blank when the Note has no figure. */
export const PayPeriod = z.enum(['year', 'hour']).nullable();

/**
 * The `pay-range-order` rule for a kind whose schema has these pay fields.
 *
 * Each of `ranges` names a minimum field and a maximum field, and all of them share `pay_period`.
 */
export function payRangeOrder(ranges: readonly (readonly [min: string, max: string])[]) {
  return ({ fields }: RuleInput): Breach[] => {
    const breaches: Breach[] = [];
    const hasFigure = ranges.flat().some((field) => typeof fields[field] === 'number');
    if (hasFigure && fields.pay_period === null) {
      breaches.push({ rule: 'pay-range-order', message: 'pay_period: must be year or hour once a pay figure is set.' });
    }

    for (const [minField, maxField] of ranges) {
      const min = fields[minField];
      const max = fields[maxField];
      if (typeof min !== 'number' || typeof max !== 'number' || min <= max) continue;
      breaches.push({ rule: 'pay-range-order', message: `${minField}: ${min} is above ${maxField}, ${max}.` });
    }
    return breaches;
  };
}
