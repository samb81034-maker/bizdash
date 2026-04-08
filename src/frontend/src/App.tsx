import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Layout } from "./components/Layout";
import DashboardPageComponent from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RevenuePage from "./pages/RevenuePage";
import UsersPageComponent from "./pages/UsersPage";

// Auth guard component — redirects to /login when unauthenticated
function AuthGuard() {
  const { loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (loginStatus !== "success" && loginStatus !== "logging-in") {
      router.navigate({ to: "/login" });
    }
  }, [loginStatus]);

  if (loginStatus !== "success") {
    return null;
  }

  return <Outlet />;
}

// Login redirect guard — if already logged in, go to dashboard
function LoginGuard() {
  const { loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (loginStatus === "success") {
      router.navigate({ to: "/" });
    }
  }, [loginStatus]);

  return <LoginPage />;
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginGuard,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth",
  component: AuthGuard,
});

const layoutRoute = createRoute({
  getParentRoute: () => authRoute,
  id: "layout",
  component: Layout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/",
  component: DashboardPageComponent,
});

const revenueRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/revenue",
  component: RevenuePage,
});

const usersRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/users",
  component: UsersPageComponent,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  authRoute.addChildren([
    layoutRoute.addChildren([dashboardRoute, revenueRoute, usersRoute]),
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
