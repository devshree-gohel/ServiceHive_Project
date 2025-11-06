import { useState, useEffect } from 'react';
import { Clock, User, ArrowLeftRight, Check, X } from 'lucide-react';
import { swapService } from '../services/api';
import Layout from '../components/Layout';

export default function Requests() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await swapService.getMySwapRequests();
      setIncoming(data.incoming);
      setOutgoing(data.outgoing);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (requestId, accept) => {
    try {
      await swapService.respondToSwapRequest(requestId, accept);
      loadRequests();
      alert(accept ? 'Swap accepted successfully!' : 'Swap rejected');
    } catch (error) {
      alert(error?.message || 'Failed to respond to swap request');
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

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      ACCEPTED: 'bg-green-100 text-green-700 border-green-200',
      REJECTED: 'bg-red-100 text-red-700 border-red-200',
    };
    return styles[status] || styles.PENDING;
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Swap Requests</h1>
          <p className="text-gray-600">Manage incoming and outgoing swap requests</p>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Incoming Requests</h2>
            {incoming.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8 text-center">
                <p className="text-gray-600">No incoming requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {incoming.map((request) => (
                  <div
                    key={request.id}
                    className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <User className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">
                        {request.requester?.name} wants to swap
                      </span>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-6">
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 mb-2">They offer:</p>
                        <p className="font-semibold text-gray-900 mb-1">
                          {request.requester_slot?.title}
                        </p>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.requester_slot?.start_time)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.requester_slot?.end_time)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-center">
                        <ArrowLeftRight className="w-6 h-6 text-gray-400" />
                      </div>

                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 mb-2">Your slot:</p>
                        <p className="font-semibold text-gray-900 mb-1">
                          {request.receiver_slot?.title}
                        </p>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.receiver_slot?.start_time)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.receiver_slot?.end_time)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleRespond(request.id, false)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-red-300 text-red-700 rounded-lg font-medium hover:bg-red-50 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                      <button
                        onClick={() => handleRespond(request.id, true)}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
                      >
                        <Check className="w-4 h-4" />
                        Accept Swap
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Outgoing Requests</h2>
            {outgoing.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8 text-center">
                <p className="text-gray-600">No outgoing requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {outgoing.map((request) => (
                  <div
                    key={request.id}
                    className="bg-white rounded-xl shadow-md border border-gray-100 p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-gray-600" />
                        <span className="font-medium text-gray-900">
                          Sent to {request.receiver?.name}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 mb-2">You offered:</p>
                        <p className="font-semibold text-gray-900 mb-1">
                          {request.requester_slot?.title}
                        </p>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.requester_slot?.start_time)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.requester_slot?.end_time)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-center">
                        <ArrowLeftRight className="w-6 h-6 text-gray-400" />
                      </div>

                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 mb-2">Their slot:</p>
                        <p className="font-semibold text-gray-900 mb-1">
                          {request.receiver_slot?.title}
                        </p>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.receiver_slot?.start_time)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(request.receiver_slot?.end_time)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}