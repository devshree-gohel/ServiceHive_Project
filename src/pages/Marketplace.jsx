import { useState, useEffect } from 'react';
import { Calendar, Clock, User, ArrowLeftRight, X } from 'lucide-react';
import { eventService, swapService } from '../services/api';
import Layout from '../components/Layout';

export default function Marketplace() {
  const [swappableSlots, setSwappableSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedMySlot, setSelectedMySlot] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [slots, myEvents] = await Promise.all([
        eventService.getSwappableSlots(),
        eventService.getMyEvents(),
      ]);
      setSwappableSlots(slots);
      setMySwappableSlots(myEvents.filter((e) => e.status === 'SWAPPABLE'));
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSwap = (slot) => {
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleSubmitSwap = async () => {
    if (!selectedMySlot || !selectedSlot) return;

    try {
      await swapService.createSwapRequest(selectedMySlot, selectedSlot.id);
      setShowModal(false);
      setSelectedSlot(null);
      setSelectedMySlot('');
      loadData();
      alert('Swap request sent successfully!');
    } catch (error) {
      alert(error?.message || 'Failed to create swap request');
    }
  };

  const formatDateTime = (datetime) => {
    return new Date(datetime).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Marketplace</h1>
          <p className="text-gray-600">Find and request swaps from other users</p>
        </div>

        {swappableSlots.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No swappable slots available</h3>
            <p className="text-gray-600">Check back later for available time slots</p>
          </div>
        ) : (
          <div className="space-y-4">
            {swappableSlots.map((slot) => (
              <div
                key={slot.id}
                className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-semibold text-gray-900">{slot.title}</h3>
                      <span className="px-3 py-1 rounded-full text-xs font-medium border bg-green-100 text-green-700 border-green-200">
                        SWAPPABLE
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{formatDateTime(slot.start_time)}</span>
                        <span className="text-gray-400">→</span>
                        <span>{formatDateTime(slot.end_time)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>Offered by {slot.owner_name}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRequestSwap(slot)}
                    disabled={mySwappableSlots.length === 0}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    Request Swap
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mySwappableSlots.length === 0 && swappableSlots.length > 0 && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> You need to mark at least one of your events as swappable before you
              can request swaps.
            </p>
          </div>
        )}
      </div>

      {showModal && selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Request Swap</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">You want to swap:</h3>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-semibold text-gray-900">{selectedSlot.title}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {formatDateTime(selectedSlot.start_time)} → {formatDateTime(selectedSlot.end_time)}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select one of your swappable slots to offer:
              </label>
              <select
                value={selectedMySlot}
                onChange={(e) => setSelectedMySlot(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a slot...</option>
                {mySwappableSlots.map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {slot.title} - {formatDateTime(slot.start_time)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitSwap}
                disabled={!selectedMySlot}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}