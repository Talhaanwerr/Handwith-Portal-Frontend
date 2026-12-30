"use client";

import { memo, type ReactNode, type Ref } from "react";
import { BoArt, RubyArt } from "@shared/art/SesameArt";
import { Picture } from "@shared/art/PictureArt";
import type { Customer, ToyId } from "@shared/art/tiny-toy-shop/rounds";

/**
 * TINY TOY SHOP'S PARTS — the customer at the counter with a picture bubble,
 * and the shop's one missing prop, a wicker basket, drawn simply in CSS.
 * Nothing here moves by itself.
 */

/** The customer, cheering once served. What they want goes in a bubble;
 *  with nothing to show there is no bubble. */
export const ShopCustomer = memo(function ShopCustomer({
  who,
  happy,
  children,
}: {
  who: Customer;
  happy: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="tys-customer" aria-hidden="true">
      {children !== undefined && <div className="tys-bubble">{children}</div>}
      <div className="tys-pal">
        {who === "ruby" ? (
          <RubyArt mood={happy ? "happy" : "idle"} wave={happy} />
        ) : (
          <BoArt mood={happy ? "happy" : "idle"} />
        )}
      </div>
    </div>
  );
});

/** N toy pictures together: what the customer wants. The stylesheet sizes
 *  them by `data-n`, big when there are few. */
export function ToyRow({ toy, n }: { toy: ToyId; n: number }) {
  return (
    <span className="tys-row" data-n={n}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="tys-row-toy">
          <Picture id={toy} />
        </span>
      ))}
    </span>
  );
}

/** The wicker basket on the counter; what is in it sits on top. */
export function Basket({
  basketRef,
  children,
}: {
  basketRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}) {
  return (
    <div ref={basketRef} className="tys-basket">
      <span className="tys-basket-handle" aria-hidden="true" />
      <div className="tys-basket-load">{children}</div>
      <span className="tys-basket-body" aria-hidden="true" />
    </div>
  );
}
