"use client";

interface Props {
  children: React.ReactNode;
}

import { MyUserContextProvider } from "@/hooks/useUser";
import React from "react";

const UserProvider: React.FC<Props> = ({ children }) => {
  return <MyUserContextProvider>{children}</MyUserContextProvider>;
};

export default UserProvider;
