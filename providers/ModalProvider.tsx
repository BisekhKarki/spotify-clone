"use client";

import AuthModal from "@/components/AuthModal";
import SuscribeModal from "@/components/SuscribeModal";
import UploadModal from "@/components/UploadModal";
import { ProductWithPrice } from "@/types";

import { useEffect, useState } from "react";

interface Props {
  products: ProductWithPrice[];
}

const ModalProvider = ({ products }: Props) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <AuthModal />
      <UploadModal />
      <SuscribeModal products={products} />
    </>
  );
};

export default ModalProvider;
