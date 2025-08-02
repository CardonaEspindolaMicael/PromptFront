
import { createBrowserRouter, RouterProvider} from "react-router-dom";
import AuthOutlet from '@auth-kit/react-router/AuthOutlet'
import { TestVista } from "./view/TestVista.jsx";





const router = createBrowserRouter([
  {
    element: <AuthOutlet fallbackPath="/" />,
    children: [
    {/*  { path: "/", element: <TestVista /> }*/} ,

    ],
  },
  { path: "/", element: <TestVista /> },
  { path: "*", element: <h1>Page Not Found</h1> },
]);

function Main() {
  return <RouterProvider router={router} future={{ v7_startTransition: true, v7_relativeSplatPath: true }} />;
}


export default Main;