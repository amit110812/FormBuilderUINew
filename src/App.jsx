
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import FormBuilder from "./pages/FormBuilder";
import MyForms from "./pages/MyForms";
import DataView from "./pages/DataView";
import Profile from "./pages/Profile";
import PublicForm from "./pages/PublicForm";
import AuthenticatedLayout from "./components/AuthenticatedLayout";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/form/:formId" element={<PublicForm />} />
      <Route path="/form/:formId/:formName/:submissionId" element={<PublicForm />} />
      <Route path="/" element={<AuthenticatedLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="upload" element={<Upload />} />
        <Route path="forms" element={<FormBuilder />} />
        <Route path="my-forms" element={<MyForms />} />
        <Route path="data" element={<DataView />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
