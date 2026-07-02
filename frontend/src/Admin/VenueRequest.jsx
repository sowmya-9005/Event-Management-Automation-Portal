import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../api/axios';

const VenueRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Note: Backend enforces admin via token; UI shows actions and surfaces 401/403 errors

  const fetchVenueRequests = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching venue requests...');
      
      // Fetch the venue requests
      const response = await api.get('/venues/requests', {
        withCredentials: true,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Venue requests API Response:', response);
      
      // Handle different response formats
      let requestsData = [];
      if (Array.isArray(response.data)) {
        requestsData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        requestsData = response.data.data;
      } else if (response.data && response.data.requests) {
        requestsData = response.data.requests;
      }
      
      console.log('Processed venue requests:', requestsData);
      
      if (requestsData.length === 0) {
        console.warn('No venue requests found. This might be normal if no requests have been made yet.');
      }
      
      setRequests(requestsData);
    } catch (error) {
      console.error('Error in fetchVenueRequests:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url
      });
      
      let errorMessage = 'Failed to load venue requests. ';
      
      if (error.response) {
        if (error.response.status === 401) {
          errorMessage += 'Please log in to continue.';
        } else if (error.response.status === 403) {
          errorMessage += 'You do not have permission to view this page.';
        } else if (error.response.status === 404) {
          errorMessage += 'The requested resource was not found.';
        } else {
          errorMessage += `Server responded with ${error.response.status}: ${error.response.statusText}`;
        }
      } else if (error.request) {
        errorMessage += 'No response from server. Please check your connection.';
      } else {
        errorMessage += error.message;
      }
      
      toast.error(errorMessage, { autoClose: 5000 });
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVenueRequests();
    
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchVenueRequests, 30000);
    return () => clearInterval(interval);
  }, [fetchVenueRequests]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/venues/requests/${id}`, { status });
      toast.success(`Request ${status} successfully`);
      fetchVenueRequests();
    } catch (error) {
      console.error('Error updating request status:', error);
      if (error.response?.status === 403) {
        toast.error('Only admins can approve or reject venue requests');
      } else if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
      } else {
        toast.error('Failed to update request status');
      }
    }
  };

  const handleSelect = (id) => {
    setSelected(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleBulkAction = async (status) => {
    try {
      const promises = selected.map(id => 
        api.put(`/venues/requests/${id}`, { status })
      );
      
      await Promise.all(promises);
      toast.success(`Successfully ${status} ${selected.length} request(s)`);
      setSelected([]);
      fetchVenueRequests();
    } catch (error) {
      console.error('Error in bulk update:', error);
      toast.error('Failed to update some requests');
    }
  };

  // Filter requests based on status and search term
  const filteredRequests = requests.filter(request => {
    const matchesFilter = filter === 'all' || request.status === filter;
    const matchesSearch = 
      request.venueName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.facultyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.purpose?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && (searchTerm === '' || matchesSearch);
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Venue Requests</h1>
        <div className="space-x-2">
          {selected.length > 0 && (
            <>
              <button 
                onClick={() => handleBulkAction('approved')}
                className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600"
              >
                Approve Selected
              </button>
              <button 
                onClick={() => handleBulkAction('rejected')}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
              >
                Reject Selected
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded border ${filter === 'all' ? 'bg-gray-900 text-white' : 'bg-white text-gray-700'}`}
          >
            All ({requests.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1 rounded border ${filter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-white text-gray-700'}`}
          >
            Pending ({requests.filter(r => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-3 py-1 rounded border ${filter === 'approved' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'}`}
          >
            Approved ({requests.filter(r => r.status === 'approved').length})
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-3 py-1 rounded border ${filter === 'rejected' ? 'bg-red-600 text-white' : 'bg-white text-gray-700'}`}
          >
            Rejected ({requests.filter(r => r.status === 'rejected').length})
          </button>
        </div>
        <div>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by venue, faculty or purpose"
            className="border rounded px-3 py-1 w-72"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input 
                  type="checkbox" 
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  checked={selected.length > 0 && selected.length === filteredRequests.length}
                  onChange={() => 
                    setSelected(selected.length === filteredRequests.length 
                      ? [] 
                      : filteredRequests.map(r => r._id)
                    )
                  }
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Event
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Venue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Faculty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Purpose
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan="10" className="px-6 py-4 text-center text-sm text-gray-500">
                  No venue requests found
                </td>
              </tr>
            ) : (
              filteredRequests.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      checked={selected.includes(r._id)}
                      onChange={() => handleSelect(r._id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {r.eventName || r.purpose || r.eventType || 'Venue Request'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {r.venueName || '-'} • {(() => {
                        const d = r.date || (r.startTime ? new Date(r.startTime).toISOString().slice(0,10) : '');
                        const fmt = (t) => {
                          if (!t) return '';
                          const ms = Date.parse(t);
                          return Number.isNaN(ms) ? t : new Date(ms).toLocaleTimeString();
                        };
                        const a = fmt(r.startTime);
                        const b = fmt(r.endTime);
                        const time = a && b ? `${a}-${b}` : a || b || '';
                        return [d, time].filter(Boolean).join(' ');
                      })()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{r.venueName || r.venue?.name || r.venue || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{r.facultyName || r.requestedBy?.name || r.requestedBy || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{r.date || (r.startTime ? new Date(r.startTime).toISOString().slice(0,10) : (r.endTime ? new Date(r.endTime).toISOString().slice(0,10) : 'N/A'))}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{(() => {
                      const fmt = (t) => {
                        if (!t) return '';
                        const ms = Date.parse(t);
                        return Number.isNaN(ms) ? t : new Date(ms).toLocaleString();
                      };
                      const a = fmt(r.startTime);
                      const b = fmt(r.endTime);
                      return a && b ? `${a} - ${b}` : a || b || '-';
                    })()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{r.purpose || '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{r.eventType || '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      r.status === 'approved' ? 'bg-green-100 text-green-800' :
                      r.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {r.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(r._id, 'approved')}
                          className="mr-3 text-green-600 hover:text-green-900"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(r._id, 'rejected')}
                          className="text-red-600 hover:text-red-900"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick pauseOnFocusLoss draggable pauseOnHover />
    </div>
  );
};

export default VenueRequests;