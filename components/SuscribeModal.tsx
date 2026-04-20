"use client";

import { Price, ProductWithPrice } from "@/types";
import Modal from "./Modal";
import Button from "./Button";
import { useState } from "react";
import { useUser } from "@/hooks/useUser";
import toast from "react-hot-toast";
import { postData } from "@/libs/helpers";
import { url } from "inspector";
import { getStripe } from "@/libs/stripeClient";
import useSubscribeModal from "@/hooks/useSubscribeModal";

interface Props {
  products: ProductWithPrice[];
}

const formatPrice = (price: Price) => {
  const priceString = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currency,
    minimumFractionDigits: 0,
  }).format((price?.unit_amount || 0) / 100);

  return priceString;
};

const SuscribeModal = ({ products }: Props) => {
  const subscribeModal = useSubscribeModal();

  const { user, isLoading, subscription } = useUser();

  const [priceIdLoading, setPriceIdLoading] = useState<string | undefined>(
    undefined,
  );

  const onChange = (open: boolean) => {
    if (!open) {
      subscribeModal.onClose();
    }
  };

  const handleCheckout = async (price: Price) => {
    setPriceIdLoading(price.id);
    if (!user) {
      setPriceIdLoading(undefined);
      return toast.error("You must be logged in");
    }

    if (subscription) {
      setPriceIdLoading(undefined);
      return toast.error("Already Suscribed");
    }
    const priceId = price.id;
    if (!priceId || typeof priceId !== "string") {
      throw new Error("Invalid priceId");
    }

    try {
      const { url } = await postData({
        url: "/api/create-checkout-session",
        data: { priceId },
      });

      const stripe = (await getStripe()) as any;
      if (!stripe) return;

      if (url) {
        window.location.href = url;
      }
      //   stripe.redirectToCheckout({
      //     url,
      //   });
    } catch (error) {
      toast.error((error as Error)?.message);
    } finally {
      setPriceIdLoading(undefined);
    }
  };

  let content = <div className="text-center">No products available.</div>;

  if (products.length) {
    content = (
      <div>
        {products.map((product) => {
          if (!product.prices) {
            return <div key={product.id}>No prices Available</div>;
          }

          return product.prices.map((price) => (
            <Button
              onClick={() => handleCheckout(price)}
              disabled={isLoading || price.id === priceIdLoading}
              className="mb-4"
              key={price.id}
            >{`Subscribe for ${formatPrice(price)} a ${price.interval}`}</Button>
          ));
        })}
      </div>
    );
  }

  if (subscription) {
    content = <div className="text-center">Already Subscribed</div>;
  }

  return (
    <Modal
      title="Only for Premium users"
      description="Listen to music with Spotify Premium"
      isOpen={subscribeModal.isOpen}
      onChange={onChange}
    >
      {" "}
      {content}
    </Modal>
  );
};

export default SuscribeModal;
