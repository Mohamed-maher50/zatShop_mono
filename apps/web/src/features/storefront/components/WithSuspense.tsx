import { ComponentType, ReactNode, Suspense } from "react";

const WithSuspense = <P extends object>(
  Component: ComponentType<P>,
  Loading: ReactNode,
) => {
  return function SuspendedComponent(props: P) {
    return (
      <Suspense fallback={Loading}>
        <Component {...props} />
      </Suspense>
    );
  };
};

export default WithSuspense;
