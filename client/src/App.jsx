import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer'; 
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import CreateCourse from './pages/CreateCourse';
import MyCourses from './pages/MyCourses';
import EditCourse from './pages/EditCourse';
import EditLesson from './pages/EditLesson';
import Catalog from './pages/Catalog';
import CourseSettings from './pages/CourseSettings';
import AdminUsers from './pages/AdminUsers'; 

function Layout({ children }) {
    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Navbar />
            <main className="flex-1">
                {children}
            </main>
            <Footer />
        </div>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Layout>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/" element={<CourseList />} />
                        <Route path="/courses/:id" element={<CourseDetail />} />
                        
                        <Route
                            path="/courses/new"
                            element={
                                <ProtectedRoute roles={['teacher', 'admin']}>
                                    <CreateCourse />
                                </ProtectedRoute>
                            }
                        />
                        
                        <Route 
                            path="/my-courses" 
                            element={
                                <ProtectedRoute>
                                    <MyCourses />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route 
                            path="/courses/:id/edit" 
                            element={
                                <ProtectedRoute roles={['teacher', 'admin']}>
                                    <EditCourse />
                                </ProtectedRoute>
                            } 
                        />

                        <Route 
                            path="/courses/:id/settings" 
                            element={
                                <ProtectedRoute roles={['teacher', 'admin']}>
                                    <CourseSettings />
                                </ProtectedRoute>
                            } 
                        />

                        <Route 
                            path="/courses/:id/lessons/:lessonId/edit" 
                            element={
                                <ProtectedRoute roles={['teacher', 'admin']}>
                                    <EditLesson />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route path="/catalog" element={<Catalog />} />

                        {/* Маршрут только для администратора */}
                        <Route 
                            path="/admin/users" 
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <AdminUsers />
                                </ProtectedRoute>
                            } 
                        />
                        
                        {/* Если маршрут не найден, редирект на главную */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Layout>
            </BrowserRouter>
        </AuthProvider>
    );
}