import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageContainer from "../components/layout/PageContainer";
import { Card } from "../components/ui/Card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../components/ui/Table";
import Button from "../components/common/Button";

import Modal from "../components/common/Modal";
import Toast from "../components/common/Toast";
import Input from "../components/common/Input";
import Select from "../components/common/Select";
import {
  Plus,
  Users,
  Upload,
  FileText,
  Clock,
  Minus,
  FileDown,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { leadsApi } from "../services/leads.api";
import { countryCodes } from "../constants/countryCodes";
import { useAuth } from "../context/AuthContext";
import { agentApi } from "../services/agent.api";

const Calls = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [batchCalls, setBatchCalls] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Specific state for Batch Modal
  const [batchTab, setBatchTab] = useState("upload"); // 'upload' | 'contacts'
  const [sendTime, setSendTime] = useState("now"); // 'now' | 'schedule'
  const [concurrency, setConcurrency] = useState(1);

  // Agent Selection State
  const [agentsList, setAgentsList] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  const [agentSearchQuery, setAgentSearchQuery] = useState("");
  const [isAgentsLoading, setIsAgentsLoading] = useState(false);

  const [isViewBatchModalOpen, setIsViewBatchModalOpen] = useState(false);
  const [viewBatchData, setViewBatchData] = useState([]);
  const [selectedBatchCall, setSelectedBatchCall] = useState(null);
  const [isViewLoading, setIsViewLoading] = useState(false);

  const [fromNumbers, setFromNumbers] = useState([]);
  const [selectedFromNumber, setSelectedFromNumber] = useState("");

  // Country Selection State
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(
    countryCodes.find((c) => c.code === "US") || countryCodes[0],
  );
  const [countrySearchQuery, setCountrySearchQuery] = useState("");

  const [testCallNumber, setTestCallNumber] = useState("");
  const [isTestCalling, setIsTestCalling] = useState(false);
  const [toast, setToast] = useState({
    isVisible: false,
    message: "",
    type: "info",
  });

  const showToast = (type, message) => {
    setToast({ isVisible: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, isVisible: false })), 3000);
  };

  const handleTestCall = async () => {
    if (!testCallNumber) {
      showToast("error", "Please enter a phone number");
      return;
    }

    const fullNumber = selectedCountry.dial_code + testCallNumber;
    setIsTestCalling(true);

    try {
      const response = await fetch(
        "https://api.retellai.com/v2/create-phone-call",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer key_1dd94f9ae50f6036c5b20f4ceaa5",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            agent_id: "agent_7d52017fc7dbc76d2819245469",
            from_number: "+14472273191",
            to_number: fullNumber,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to initiate call");
      }

      const data = await response.json();
      console.log("Call initiated:", data);

      setIsCallModalOpen(false);
      setTestCallNumber("");

      // Show success message with action
      setToast({
        isVisible: true,
        message: "The call is been initiated and check the call logs page",
        type: "success",
        action: {
          label: "View Logs",
          onClick: () => navigate("/voice/call-logs"),
        },
      });
    } catch (error) {
      console.error("Test call failed:", error);
      showToast("error", error.message || "Failed to initiate call");
    } finally {
      setIsTestCalling(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchBatchCalls();
    fetchPhoneNumbers();
  }, []);

  const fetchBatchCalls = async () => {
    setIsLoading(true);
    try {
      const response = await leadsApi.getLeads();
      // leadsApi.getLeads() returns { data: [...] } structure based on previous interactions
      const data = response.data || [];
      setBatchCalls(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch leads", error);
      setBatchCalls([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewBatch = async (batchCall) => {
    console.log("View Batch Clicked:", batchCall);
    setSelectedBatchCall(batchCall);
    setIsViewBatchModalOpen(true);
    setIsViewLoading(true);
    setViewBatchData([]);

    try {
      const url =
        batchCall.tasks_url ||
        batchCall.trigger_data_url ||
        batchCall.recipient_data_url;
      console.log("Data URL derived:", url);

      if (url) {
        console.log("Fetching from URL...");
        const response = await fetch(url);
        console.log("Response status:", response.status);

        if (response.ok) {
          const data = await response.json();
          console.log("Data fetched:", data);
          setViewBatchData(Array.isArray(data) ? data : []);
        } else {
          console.error("Failed to load batch data URL");
        }
      } else {
        console.warn(
          "No tasks_url or trigger_data_url found in batch object",
          batchCall,
        );
      }
    } catch (error) {
      console.error("Failed to fetch batch view data", error);
    } finally {
      setIsViewLoading(false);
    }
  };

  const fetchPhoneNumbers = async () => {
    try {
      const data = await retellApi.getPhoneNumbers();
      if (Array.isArray(data)) {
        const formatted = data.map((pt) => ({
          label: pt.phone_number_pretty || pt.phone_number,
          value: pt.phone_number,
        }));
        setFromNumbers(formatted);
      }
    } catch (err) {
      console.error("Failed to fetch phone numbers", err);
    }
  };

  const fetchAgents = async () => {
    if (!user) return;
    setIsAgentsLoading(true);

    console.log("fetchAgents - User Object:", user);

    try {
      const userId = user.id || user.userId || user._id;
      const role = user?.role?.name || user?.role || "";
      const roleName = String(role).toUpperCase();

      console.log("Detected Role Name:", roleName);

      let response;
      const isAdmin =
        roleName === "SUPER_ADMIN" ||
        roleName === "ADMIN" ||
        roleName === "SUPERADMIN" ||
        user?.role_id === 1 ||
        user?.roleId === 1;

      if (isAdmin) {
        response = await agentApi.getAdminVoiceAgents();
      } else {
        response = await agentApi.getVoiceAgents(userId);
      }

      console.log("Agent Fetch Response:", response);

      if (response?.data?.agents && Array.isArray(response.data.agents)) {
        setAgentsList(response.data.agents);
      } else if (response?.data && Array.isArray(response.data)) {
        setAgentsList(response.data);
      } else if (Array.isArray(response)) {
        setAgentsList(response);
      } else {
        console.warn("Unexpected API response structure:", response);
        setAgentsList([]);
      }
    } catch (error) {
      console.error("Failed to fetch agents", error);
      setAgentsList([]);
    } finally {
      setIsAgentsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [user]);

  // Filter calls based on search query
  const filteredCalls = batchCalls.filter(
    (call) =>
      (call.contactPersonName?.toLowerCase() || "").includes(
        searchQuery.toLowerCase(),
      ) ||
      (call.phone?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (call.email?.toLowerCase() || "").includes(searchQuery.toLowerCase()),
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredCalls.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedCalls = filteredCalls.slice(startIndex, endIndex);

  // Reset to page 1 when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "sent":
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
      case "new":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case "new":
        return "Pending";
      case "completed":
        return "Completed";
      case "scheduled":
        return "Scheduled";
      default:
        return status || "Pending";
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <PageContainer
      title="Leads Calls"
      subtitle="Manage your active call campaigns and individual calls"
      actions={
        <div className="flex gap-3">
          <Button icon={Plus} onClick={() => setIsCallModalOpen(true)}>
            Test Call
          </Button>
        </div>
      }
    >
      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, isVisible: false }))}
        action={toast.action}
      />
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search campaigns by name, status, or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent text-sm"
          />
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone Number</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Call Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5)
                .fill(0)
                .map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-5 bg-gray-200 rounded w-16 animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="h-8 bg-gray-200 rounded w-16 ml-auto animate-pulse" />
                    </TableCell>
                  </TableRow>
                ))
            ) : paginatedCalls.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-gray-500"
                >
                  {searchQuery
                    ? "No leads found matching your search."
                    : "No leads found."}
                </TableCell>
              </TableRow>
            ) : (
              paginatedCalls.map((call) => (
                <TableRow key={call.id}>
                  <TableCell className="font-medium">
                    {call.contactPersonName || "Unknown"}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {call.phone || "-"}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {call.email || "-"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(call.callStatus || call.status || "Pending")}`}
                    >
                      {getStatusLabel(call.callStatus || call.status)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewBatch(call)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Controls */}
        {!isLoading && filteredCalls.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {startIndex + 1}-{Math.min(endIndex, filteredCalls.length)} of{" "}
                {filteredCalls.length}
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>

                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`min-w-[32px] h-8 px-2 rounded text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? "bg-[var(--color-primary)] text-white"
                            : "hover:bg-gray-100 text-gray-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Test Call Modal */}
      <Modal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        title="Test Call"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <Button variant="ghost" onClick={() => setIsCallModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleTestCall} disabled={isTestCalling}>
              {isTestCalling ? "Initiating..." : "Test Call"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 ml-1 block mb-1.5">
              To Number <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="w-[120px]">
                <div
                  onClick={() => setIsCountryModalOpen(true)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm flex items-center justify-between cursor-pointer hover:border-gray-300 bg-white"
                >
                  <span className="truncate">{selectedCountry?.dial_code}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 rotate-90" />
                </div>
              </div>
              <div className="flex-1">
                <Input
                  placeholder="5551234567"
                  className="w-full"
                  value={testCallNumber}
                  onChange={(e) => setTestCallNumber(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1.5 ml-1">
              Format: 5551234567 (10 digits)
            </p>
          </div>
        </div>
      </Modal>

      {/* Create Batch Call Modal */}
      <Modal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        title="Create Batch Call"
        size="3xl"
        footer={
          <div className="flex justify-between items-center w-full">
            <div className="flex gap-4 text-sm text-gray-500 font-medium">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" /> 0 recipients
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> ~0 min estimated
              </span>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsBatchModalOpen(false)}
              >
                Save Draft
              </Button>
              <Button onClick={() => setIsBatchModalOpen(false)}>
                Send Now
              </Button>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[65vh] overflow-hidden">
          {/* Left Column: Form Info */}
          <div className="overflow-y-auto pr-2 space-y-8 pb-4">
            {/* 1. Batch Information */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Batch Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Basic details for your batch call
                  </p>
                </div>
              </div>
              <div className="space-y-4 pl-1">
                <Input
                  label="Batch Call Name"
                  placeholder="Enter batch name..."
                  required
                />
                <Select
                  label="From Number"
                  options={fromNumbers}
                  placeholder="Select number"
                  value={selectedFromNumber}
                  onChange={(e) => setSelectedFromNumber(e.target.value)}
                  required
                />
              </div>
            </section>

            {/* 2. Recipients */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-green-50 rounded-lg text-green-600">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Recipients</h3>
                  <p className="text-xs text-gray-500">
                    Add contacts to your batch call
                  </p>
                </div>
              </div>

              <div className="bg-gray-50/50 p-1.5 rounded-lg flex gap-1 mb-4">
                <button
                  onClick={() => setBatchTab("upload")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${batchTab === "upload" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <Upload className="w-4 h-4" /> Upload CSV
                </button>
                <button
                  onClick={() => setBatchTab("contacts")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${batchTab === "contacts" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <Users className="w-4 h-4" /> Select Contacts (0)
                </button>
              </div>

              {batchTab === "upload" && (
                <div className="space-y-3">
                  <button className="flex items-center gap-2 text-xs font-medium text-gray-600 border border-gray-200 rounded px-3 py-1.5 hover:bg-gray-50">
                    <FileDown className="w-3.5 h-3.5" /> Download the template
                  </button>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer group bg-white">
                    <div className="w-10 h-10 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      Choose a csv or drag & drop it here.
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Up to 50 MB</p>
                  </div>
                </div>
              )}
            </section>

            {/* 3. Send Options */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-purple-50 rounded-lg text-purple-600">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Send Options</h3>
                  <p className="text-xs text-gray-500">
                    Configure when and how to send calls
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-slate-700 block mb-2">
                    When to send the calls
                  </label>
                  <div className="flex gap-4">
                    <div
                      onClick={() => setSendTime("now")}
                      className={`flex-1 border rounded-lg p-3 cursor-pointer transition-all flex items-center justify-center gap-2 font-medium text-sm ${sendTime === "now" ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      Send Now
                    </div>
                    <div
                      onClick={() => setSendTime("schedule")}
                      className={`flex-1 border rounded-lg p-3 cursor-pointer transition-all flex items-center justify-center gap-2 font-medium text-sm ${sendTime === "schedule" ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      Schedule
                    </div>
                  </div>
                </div>

                {sendTime === "schedule" && (
                  <div className="animate-in fade-in slide-in-from-top-1">
                    <Input
                      icon={Calendar}
                      placeholder="Select date and time"
                      type="datetime-local"
                    />
                  </div>
                )}

                <div>
                  <label className="text-sm font-semibold text-slate-700 block mb-2">
                    Reserved Concurrency for Other Calls
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Number of concurrency reserved for all other calls, such as
                    inbound calls.
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setConcurrency(Math.max(0, concurrency - 1))
                      }
                      className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <div className="w-16 h-9 flex items-center justify-center border border-gray-200 rounded-lg font-mono font-medium">
                      {concurrency}
                    </div>
                    <button
                      onClick={() => setConcurrency(concurrency + 1)}
                      className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Preview */}
          <div className="hidden lg:flex flex-col border-l border-gray-100 pl-8 h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">
                Recipients Preview
              </h3>
              <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                1 contacts
              </span>
            </div>

            <div className="flex-1 overflow-hidden border border-gray-200 rounded-xl bg-white shadow-sm flex flex-col">
              <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                <h4 className="text-sm font-semibold text-gray-900">
                  Recipients
                </h4>
              </div>
              <div className="flex-1 overflow-auto">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                      <TableHead className="whitespace-nowrap min-w-[60px]">
                        ID
                      </TableHead>
                      <TableHead className="whitespace-nowrap min-w-[140px]">
                        phone number
                      </TableHead>
                      <TableHead className="whitespace-nowrap min-w-[160px]">
                        ignore e164 validation
                      </TableHead>
                      <TableHead className="whitespace-nowrap min-w-[140px]">
                        dynamic variable1
                      </TableHead>
                      <TableHead className="whitespace-nowrap min-w-[140px]">
                        dynamic variable2
                      </TableHead>
                      <TableHead className="whitespace-nowrap min-w-[100px]">
                        status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>1</TableCell>
                      <TableCell>+918610808451</TableCell>
                      <TableCell>false</TableCell>
                      <TableCell className="text-gray-400 italic">-</TableCell>
                      <TableCell className="text-gray-400 italic">-</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                          valid
                        </span>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Country Selection Modal */}
      <Modal
        isOpen={isCountryModalOpen}
        onClose={() => setIsCountryModalOpen(false)}
        title="Select Country"
        size="md"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search country or code..."
              value={countrySearchQuery}
              onChange={(e) => setCountrySearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent text-sm"
              autoFocus
            />
          </div>

          <div className="h-[400px] overflow-y-auto border border-gray-100 rounded-lg">
            {countryCodes.filter(
              (c) =>
                c.name
                  .toLowerCase()
                  .includes(countrySearchQuery.toLowerCase()) ||
                c.dial_code.includes(countrySearchQuery) ||
                c.code.toLowerCase().includes(countrySearchQuery.toLowerCase()),
            ).length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                No countries found
              </div>
            ) : (
              countryCodes
                .filter(
                  (c) =>
                    c.name
                      .toLowerCase()
                      .includes(countrySearchQuery.toLowerCase()) ||
                    c.dial_code.includes(countrySearchQuery) ||
                    c.code
                      .toLowerCase()
                      .includes(countrySearchQuery.toLowerCase()),
                )
                .map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      setSelectedCountry(country);
                      setIsCountryModalOpen(false);
                      setCountrySearchQuery("");
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center justify-between border-b border-gray-50 last:border-0 transition-colors ${selectedCountry?.code === country.code ? "bg-blue-50 text-blue-700" : "text-gray-700"}`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-gray-900 font-medium w-8">
                        {country.code}
                      </span>
                      <span className="truncate">{country.name}</span>
                    </span>
                    <span className="text-gray-500 font-mono">
                      {country.dial_code}
                    </span>
                  </button>
                ))
            )}
          </div>
        </div>
      </Modal>

      {/* Agent Selection Modal */}
      <Modal
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
        title="Select Agent"
        size="md"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search agent..."
              value={agentSearchQuery}
              onChange={(e) => setAgentSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent text-sm"
              autoFocus
            />
          </div>

          <div className="h-[400px] overflow-y-auto border border-gray-100 rounded-lg">
            {isAgentsLoading ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                Loading agents...
              </div>
            ) : agentsList.filter((a) =>
                (a.agent_name || "")
                  .toLowerCase()
                  .includes(agentSearchQuery.toLowerCase()),
              ).length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                No agents found
              </div>
            ) : (
              agentsList
                .filter((a) =>
                  (a.agent_name || "")
                    .toLowerCase()
                    .includes(agentSearchQuery.toLowerCase()),
                )
                .map((agent) => (
                  <button
                    key={agent.agent_id}
                    onClick={() => {
                      console.log("Agent selected:", agent.agent_id);
                      setSelectedAgent(agent);
                      setIsAgentModalOpen(false);
                      setAgentSearchQuery("");
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center justify-between border-b border-gray-50 last:border-0 transition-colors ${selectedAgent?.agent_id === agent.agent_id ? "bg-blue-50 text-blue-700" : "text-gray-700"}`}
                  >
                    <span className="font-medium truncate">
                      {agent.agent_name || "Unnamed Agent"}
                    </span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                      {agent.voice_id}
                    </span>
                  </button>
                ))
            )}
          </div>
        </div>
      </Modal>

      {/* View Batch Details Modal */}
      <Modal
        isOpen={isViewBatchModalOpen}
        onClose={() => setIsViewBatchModalOpen(false)}
        title="Call Campaign Details"
        size="3xl"
        footer={
          <Button onClick={() => setIsViewBatchModalOpen(false)}>Close</Button>
        }
      >
        <div className="space-y-6">
          {/* Lead Details Section */}
          {selectedBatchCall && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                 <Users className="w-4 h-4 text-[var(--color-primary)]" />
                 Lead Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs text-gray-500 uppercase font-semibold">Contact Name</label>
                    <p className="text-sm font-medium text-gray-900">{selectedBatchCall.contactPersonName || "N/A"}</p>
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 uppercase font-semibold">Phone Number</label>
                    <p className="text-sm font-medium text-gray-900 font-mono">{selectedBatchCall.phone || "N/A"}</p>
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 uppercase font-semibold">Email</label>
                    <p className="text-sm font-medium text-gray-900">{selectedBatchCall.email || "N/A"}</p>
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 uppercase font-semibold">Status</label>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedBatchCall.callStatus || selectedBatchCall.status || "Pending")}`}>
                        {getStatusLabel(selectedBatchCall.callStatus || selectedBatchCall.status)}
                      </span>
                    </div>
                 </div>
                 {selectedBatchCall.company_name && (
                    <div>
                        <label className="text-xs text-gray-500 uppercase font-semibold">Company</label>
                        <p className="text-sm font-medium text-gray-900">{selectedBatchCall.company_name}</p>
                    </div>
                 )}
              </div>
            </div>
          )}


        </div>
      </Modal>
    </PageContainer>
  );
};

export default Calls;
