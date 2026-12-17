// // Role selection landing page

// import { useNavigate } from 'react-router';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
// import { Button } from '../components/ui/button';
// import { GraduationCap, Building2, MessageSquare } from 'lucide-react';

// export function RoleSelection() {
//   const navigate = useNavigate();

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-6">
//       <div className="max-w-4xl w-full">
//         {/* Logo and Title */}
//         <div className="text-center mb-12">
//           <div className="flex items-center justify-center gap-3 mb-4">
//             <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
//               <MessageSquare className="w-9 h-9 text-white" />
//             </div>
//           </div>
//           <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
//             SmartHire
//           </h1>
//           <p className="text-xl text-gray-600 dark:text-gray-400">
//             AI-Powered Job Matching Platform
//           </p>
//           <p className="text-gray-500 dark:text-gray-500 mt-2">
//             Connect the right talent with the right opportunities
//           </p>
//         </div>

//         {/* Role Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
//           {/* Graduate Card */}
//           <Card className="hover:shadow-xl transition-all cursor-pointer border-2 hover:border-blue-500 dark:hover:border-blue-400">
//             <CardHeader className="text-center pb-4">
//               <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                 <GraduationCap className="w-10 h-10 text-white" />
//               </div>
//               <CardTitle className="text-2xl">Fresh Graduate</CardTitle>
//               <CardDescription className="text-base">
//                 Find your dream job with AI-powered matching
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-3">
//               <ul className="space-y-2 mb-6">
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
//                   Upload CV and get instant AI analysis
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
//                   Receive personalized job recommendations
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
//                   Get skill gap analysis and career insights
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
//                   Track applications and interviews
//                 </li>
//               </ul>
//               <Button 
//                 className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
//                 size="lg"
//                 onClick={() => navigate('/graduate')}
//               >
//                 Continue as Graduate
//               </Button>
//             </CardContent>
//           </Card>

//           {/* Company Card */}
//           <Card className="hover:shadow-xl transition-all cursor-pointer border-2 hover:border-purple-500 dark:hover:border-purple-400">
//             <CardHeader className="text-center pb-4">
//               <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                 <Building2 className="w-10 h-10 text-white" />
//               </div>
//               <CardTitle className="text-2xl">Company / Recruiter</CardTitle>
//               <CardDescription className="text-base">
//                 Find the perfect candidates with AI assistance
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-3">
//               <ul className="space-y-2 mb-6">
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
//                   Post jobs and get AI-matched candidates
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
//                   View detailed candidate profiles and insights
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
//                   Manage hiring pipeline efficiently
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
//                   <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
//                   Access analytics and hiring insights
//                 </li>
//               </ul>
//               <Button 
//                 className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
//                 size="lg"
//                 onClick={() => navigate('/company')}
//               >
//                 Continue as Company
//               </Button>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Footer */}
//         <p className="text-center text-sm text-gray-500 dark:text-gray-500">
//           Powered by advanced AI to match talent with opportunities
//         </p>
//       </div>
//     </div>
//   );
// }
