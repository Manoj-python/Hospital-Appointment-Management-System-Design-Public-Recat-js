import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [filters, setFilters] = useState({
    specialization: '',
    hospitalId: '',
    doctorId: ''
  });
  const [amountPaid, setAmountPaid] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorRes, hospitalRes, appointRes] = await Promise.all([
          api.get('doctors/'),
          api.get('hospitals/'),
          api.get('appointments/')
        ]);
        setDoctors(doctorRes.data);
        setHospitals(hospitalRes.data);
        setAppointments(appointRes.data);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'specialization' && { doctorId: '' })
    }));
  };

  const handleSearchAvailability = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.doctorId) params.append('doctor', filters.doctorId);
      if (filters.hospitalId) params.append('hospital', filters.hospitalId);

      const res = await api.get(`availabilities/?${params.toString()}`);
      setAvailabilities(res.data);
    } catch (err) {
      console.error('Error fetching availability', err);
    }
  };

  const handleBook = async () => {
    if (!selectedSlot || !amountPaid) return;

    const expectedFee = parseFloat(selectedSlot.consultation_fee);
    const paidAmount = parseFloat(amountPaid);

    if (paidAmount < expectedFee) {
      alert(`Please pay at least the consultation fee: ₹${expectedFee}`);
      return;
    }

    try {
      const patientRes = await api.get('patients/me/');
      await api.post('appointments/', {
        patient: patientRes.data.id,
        doctor: selectedSlot.doctor,
        hospital: selectedSlot.hospital,
        date: selectedSlot.date,
        time: selectedSlot.start_time,
        amount_paid: paidAmount
      });

      alert('Appointment booked successfully!');
      setAvailabilities((prev) =>
        prev.filter(
          (slot) =>
            !(
              slot.doctor === selectedSlot.doctor &&
              slot.date === selectedSlot.date &&
              slot.start_time === selectedSlot.start_time
            )
        )
      );
      setSelectedSlot(null);
      setAmountPaid('');
    } catch (err) {
      console.error('Error booking appointment:', err);
      alert('Booking failed');
    }
  };

  const filteredDoctors = doctors.filter((doc) =>
    filters.specialization
      ? doc.specializations?.toLowerCase().includes(filters.specialization.toLowerCase())
      : true
  );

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
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Patient Dashboard</h2>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
        >
          Logout
        </button>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Search Doctors</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <input
              name="specialization"
              placeholder="e.g. Cardiologist"
              value={filters.specialization}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hospital</label>
            <select 
              name="hospitalId" 
              value={filters.hospitalId} 
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Hospitals</option>
              {hospitals.map((hosp) => (
                <option key={hosp.id} value={hosp.id}>
                  {hosp.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
            <select 
              name="doctorId" 
              value={filters.doctorId} 
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Doctors</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  Dr. {doc.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button 
              onClick={handleSearchAvailability}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Available Appointments */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Available Appointments</h3>
        {availabilities.length === 0 ? (
          <p className="text-gray-500">No available slots found. Try adjusting your search filters.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availabilities.map((slot) => {
              const doctor = doctors.find((d) => d.id === slot.doctor);
              const hospital = hospitals.find((h) => h.id === slot.hospital);

              return (
                <div
                  key={`${slot.id}-${slot.start_time}`}
                  className={`border rounded-lg p-4 transition ${selectedSlot?.id === slot.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:shadow-md'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">Dr. {doctor?.name}</h4>
                      <p className="text-sm text-gray-600">{doctor?.specializations}</p>
                    </div>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      ₹{slot.consultation_fee}
                    </span>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Hospital:</span> {hospital?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Date:</span> {slot.date}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Time:</span> {slot.start_time} - {slot.end_time}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => setSelectedSlot(slot)}
                    className="mt-3 w-full px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                  >
                    Book Appointment
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Form */}
      {selectedSlot && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border-t-4 border-blue-500">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">
            Book Appointment with Dr. {doctors.find(d => d.id === selectedSlot.doctor)?.name}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500">Date</p>
              <p className="font-medium">{selectedSlot.date}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Time</p>
              <p className="font-medium">{selectedSlot.start_time} - {selectedSlot.end_time}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Hospital</p>
              <p className="font-medium">{hospitals.find(h => h.id === selectedSlot.hospital)?.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Consultation Fee</p>
              <p className="font-medium">₹{selectedSlot.consultation_fee}</p>
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount to Pay (₹)</label>
            <input
              type="number"
              placeholder={`Minimum ₹${selectedSlot.consultation_fee}`}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              min={selectedSlot.consultation_fee}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={handleBook}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
            >
              Confirm Booking
            </button>
            <button
              onClick={() => setSelectedSlot(null)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Booked Appointments */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Your Booked Appointments</h3>
        {appointments.length === 0 ? (
          <p className="text-gray-500">You haven't booked any appointments yet.</p>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt) => {
              const doctor = doctors.find((d) => d.id === appt.doctor);
              const hospital = hospitals.find((h) => h.id === appt.hospital);
              return (
                <div
                  key={appt.id}
                  className="border-l-4 border-blue-500 pl-4 py-3 bg-gray-50 rounded"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">Dr. {doctor?.name}</h4>
                      <p className="text-sm text-gray-600">
                        {appt.date} at {appt.time}
                      </p>
                      <p className="text-sm text-gray-600">{hospital?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">₹{appt.amount_paid}</p>
                      {appt.doctor_share && appt.hospital_share && (
                        <p className="text-xs text-gray-500">
                          (Doctor: ₹{appt.doctor_share}, Hospital: ₹{appt.hospital_share})
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;