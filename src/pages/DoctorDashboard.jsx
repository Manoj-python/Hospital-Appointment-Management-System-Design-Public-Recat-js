import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const DoctorDashboard = () => {
  const [doctor, setDoctor] = useState(null);
  const [availabilities, setAvailabilities] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        const [doctorRes, hospitalRes, patientRes, availRes, appointRes] = await Promise.all([
          api.get('/doctors/me/'),
          api.get('/hospitals/'),
          api.get('/patients/'),
          api.get('/availabilities/'),
          api.get('/appointments/')
        ]);

        setDoctor(doctorRes.data);
        setHospitals(hospitalRes.data);

        const patientMap = {};
        patientRes.data.forEach(p => {
          patientMap[p.id] = p.name;
        });
        setPatients(patientMap);

        setAvailabilities(availRes.data.filter(a => a.doctor === doctorRes.data.id));
        setAppointments(appointRes.data.filter(a => a.doctor === doctorRes.data.id));
      } catch (err) {
        console.error('Error fetching doctor dashboard data:', err);
        if (err.response?.status === 401) {
          navigate('/login/doctor');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctorData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const getHospitalName = (id) => {
    const hospital = hospitals.find(h => h.id === id);
    return hospital ? hospital.name : 'Unknown';
  };

  const totalEarnings = appointments.reduce((total, appt) => {
    return total + parseFloat(appt.doctor_share || 0);
  }, 0).toFixed(2);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Welcome, Dr. {doctor?.name}</h2>
          <p className="text-gray-600">{doctor?.specializations}</p>
        </div>
        <div className="flex space-x-2 mt-4 md:mt-0">
          <button 
            onClick={() => navigate(`/hospital/${doctor?.id}/availability`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add Availability
          </button>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Earnings Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Your Earnings</h3>
        <div className="bg-blue-50 p-4 rounded-lg max-w-xs">
          <p className="text-sm text-blue-600">Total Earnings</p>
          <p className="text-2xl font-bold text-blue-800">₹{totalEarnings}</p>
        </div>
      </div>

      {/* Availability Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Your Availability</h3>
        {availabilities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availabilities.map(av => (
              <div key={av.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <p className="font-medium text-gray-900">{getHospitalName(av.hospital)}</p>
                <p className="text-gray-600">{av.date}</p>
                <p className="text-gray-600">{av.start_time} - {av.end_time}</p>
                <p className="text-blue-600 font-medium mt-2">₹{av.consultation_fee}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No availability records found.</p>
        )}
      </div>

      {/* Appointments Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Upcoming Appointments</h3>
        {appointments.length > 0 ? (
          <div className="space-y-4">
            {appointments.map(appt => (
              <div key={appt.id} className="border-l-4 border-blue-500 pl-4 py-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{patients[appt.patient]}</p>
                    <p className="text-gray-600">{appt.date} at {appt.time}</p>
                    <p className="text-gray-600">{getHospitalName(appt.hospital)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Your Earnings</p>
                    <p className="text-green-600 font-medium">₹{appt.doctor_share}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No upcoming appointments.</p>
        )}
      </div>

      {/* Hospitals Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Hospitals</h3>
        {hospitals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hospitals.map(h => (
              <div key={h.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <p className="font-medium text-gray-900">{h.name}</p>
                <p className="text-gray-600">{h.location}</p>
                {h.departments?.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">Departments:</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {h.departments.map(d => (
                        <span key={d.id} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {d.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No hospitals found.</p>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;