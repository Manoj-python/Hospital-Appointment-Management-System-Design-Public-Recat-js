import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) return navigate('/admin/login');

      try {
        const res = await axios.get('http://localhost:8000/api/admin/data/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDashboardData(res.data);
      } catch (err) {
        alert('Access Denied');
        navigate('/');
      }
    };

    fetchData();
  }, [navigate]);

  if (!dashboardData) return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">📊 Admin Dashboard</h2>
        <button 
          onClick={() => {
            localStorage.removeItem('adminToken');
            navigate('/');
          }}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      {/* Earnings Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Financial Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-600">Total Earnings</p>
            <p className="text-2xl font-bold text-blue-800">₹{dashboardData.total_system_earnings}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600">Doctor Earnings</p>
            <p className="text-2xl font-bold text-green-800">₹{dashboardData.total_doctor_earnings}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-purple-600">Hospital Earnings</p>
            <p className="text-2xl font-bold text-purple-800">₹{dashboardData.total_hospital_earnings}</p>
          </div>
        </div>
      </div>

      {/* Hospitals Section */}
      <div className="mb-12">
        <h3 className="text-2xl font-semibold text-gray-800 mb-6">🏥 Hospitals</h3>
        <div className="space-y-6">
          {dashboardData.hospitals.map(hosp => (
            <div key={hosp.hospital_id} className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xl font-semibold text-gray-800">{hosp.hospital_name}</h4>
                    <p className="text-gray-600">{hosp.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Appointments</p>
                    <p className="text-lg font-medium">{hosp.total_appointments}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Total Earnings</p>
                    <p className="font-medium">₹{hosp.total_earnings}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Hospital Share</p>
                    <p className="font-medium">₹{hosp.hospital_earnings}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Doctor Share</p>
                    <p className="font-medium">₹{hosp.doctor_earnings}</p>
                  </div>
                </div>

                {/* Doctors Section */}
                <div className="mt-6">
                  <h5 className="text-lg font-medium text-gray-700 mb-3">Doctors</h5>
                  <div className="space-y-4">
                    {hosp.doctors.map(doc => (
                      <div key={doc.id} className="border-l-4 border-blue-500 pl-4 py-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">Dr. {doc.name}</p>
                            <p className="text-sm text-gray-600">{doc.specializations}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">₹{doc.earnings}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {doc.qualifications} • {doc.experience} years experience
                        </p>

                        {/* Appointments */}
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700 mb-1">Appointments:</p>
                          <ul className="space-y-2">
                            {doc.appointments.map((appt, i) => (
                              <li key={i} className="text-sm bg-gray-50 p-2 rounded">
                                <p>
                                  <span className="font-medium">{appt.date} {appt.time}</span> - {appt.patient_name}
                                </p>
                                <p>
                                  Paid: ₹{appt.amount_paid} (Doctor: ₹{appt.doctor_share}, Hospital: ₹{appt.hospital_share})
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Patients Section */}
      <div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-6">👨‍⚕️ Patients</h3>
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date of Birth</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.patients.map(p => (
                  <tr key={p.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.gender}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.date_of_birth}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.unique_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;