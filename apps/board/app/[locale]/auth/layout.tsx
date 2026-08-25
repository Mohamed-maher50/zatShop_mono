import React, { ReactNode } from "react";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="container w-[90%] md:w-2/3 mx-auto mt-20">{children}</div>
  );
};

export default Layout;
