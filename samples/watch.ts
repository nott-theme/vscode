// Price watch: flag an offer that moved past the cap.
import { notify, type Offer } from './radar';

const PRICE_CAP = 0.15;
const GTIN = /^\d{8}(?:\d{4,6})?$/;

export enum Channel {
  Shop = 'shop',
  Feed = 'feed',
}

interface Snapshot<T extends Offer = Offer> {
  readonly offer: T;
  seenAt: Date;
}

export class Watch {
  private seen = new Map<string, Snapshot>();

  constructor(private readonly channel: Channel = Channel.Shop) {}

  async check(offer: Offer): Promise<boolean> {
    if (!GTIN.test(offer.gtin)) throw new TypeError(`Bad GTIN: ${offer.gtin}`);

    const last = this.seen.get(offer.gtin)?.offer.price ?? offer.price;
    const drift = (offer.price - last) / last;
    this.seen.set(offer.gtin, { offer, seenAt: new Date() });

    if (Math.abs(drift) < PRICE_CAP) return false;
    await notify(`${offer.gtin} moved ${(drift * 100).toFixed(1)}% on ${this.channel}`);
    return true;
  }
}
