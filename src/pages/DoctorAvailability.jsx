import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const DoctorAvailability = () => {
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [existingSlots, setExistingSlots] = useState([]);
  const [form, setForm] = useState({
    hospital: '',
    date: '',
    start_time: '',
    end_time: '',
    consultation_fee: '',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorRes, hospitalRes] = await Promise.all([
          api.get('/doctors/me/'),
          api.get('/hospitals/')
        ]);
        setDoctor(doctorRes.data);
        setHospitals(hospitalRes.data);
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchExistingSlots = async () => {
      if (doctor && form.date) {
        try {
          const res = await api.get(`/availabilities/?doctor=${doctor.id}&date=${form.date}`);
          setExistingSlots(res.data);
        } catch (err) {
          console.error('Error fetching existing slots:', err);
        }
      }
    };

    fetchExistingSlots();
  }, [doctor, form.date]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const isOverlapping = () => {
    const newStart = form.start_time;
    const newEnd = form.end_time;

    return existingSlots.some(slot => {
      return (
        slot.hospital !== parseInt(form.hospital) && // Allow same time only in same hospital
        ((newStart >= slot.start_time && newStart < slot.end_time) ||
         (newEnd > slot.start_time && newEnd <= slot.end_time) ||
         (newStart <= slot.start_time && newEnd >= slot.end_time))
      );
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!doctor || !form.hospital) return;

    if (isOverlapping()) {
      alert('This time overlaps with an existing availability at another hospital.');
      return;
    }

    try {
      await api.post('/availabilities/', {
        doctor: doctor.id,
        hospital: parseInt(form.hospital),
        date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        consultation_fee: form.consultation_fee,
      });

      alert('Availability added successfully!');
      navigate('/doctor/dashboard');
    } catch (err) {
      console.error('Error adding availability:', err);
      alert('Failed to add availability.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Add Availability</h2>
          <button 
            onClick={() => navigate('/doctor/dashboard')}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Back to Dashboard
          </button>
        </div>

        {doctor && hospitals.length > 0 ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hospital</label>
              <select
                name="hospital"
                value={form.hospital}
                onChange={handleChange}
                required
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
              >
                <option value="">Select a hospital</option>
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md border p-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <input
                  type="time"
                  name="start_time"
                  value={form.start_time}
                  onChange={handleChange}
                  required
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md border p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                <input
                  type="time"
                  name="end_time"
                  value={form.end_time}
                  onChange={handleChange}
                  required
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md border p-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (₹)</label>
              <input
                type="number"
                name="consultation_fee"
                value={form.consultation_fee}
                onChange={handleChange}
                required
                min="0"
                className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md border p-2"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Add Availability
              </button>
            </div>
          </form>
        ) : (
          <p className="text-gray-500">Loading doctor and hospital data...</p>
        )}

        {/* Existing Slots Preview */}
        {form.date && existingSlots.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Your existing slots on {form.date}</h3>
            <div className="space-y-2">
              {existingSlots.map(slot => {
                const hospital = hospitals.find(h => h.id === slot.hospital);
                return (
                  <div key={slot.id} className="bg-gray-50 p-3 rounded-md">
                    <p className="font-medium">{hospital?.name || 'Unknown Hospital'}</p>
                    <p>{slot.start_time} - {slot.end_time}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAvailability;