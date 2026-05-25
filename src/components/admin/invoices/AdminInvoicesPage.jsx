import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as invoiceApi from '@/services/api/invoiceApi';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import { fmt } from '@/utils/formatting';
import useToast from '@/hooks/useToast';
import './AdminInvoices.css';

export default function AdminInvoicesPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);

  // Load invoices on mount
  useEffect(() => {
    console.log('🟢 AdminInvoicesPage mounted');
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      console.log('🔵 Loading invoices...');
      setLoading(true);
      const data = await invoiceApi.getAllInvoices();
      console.log('✅ Invoices loaded:', data);
      console.log('📊 Type:', typeof data, 'Is Array:', Array.isArray(data), 'Length:', data?.length);
      
      let invoicesWithAmount = Array.isArray(data) ? data : [];
      
      // Log first invoice structure
      if (invoicesWithAmount.length > 0) {
        console.log('📋 First invoice structure:', Object.keys(invoicesWithAmount[0]), invoicesWithAmount[0]);
      }
      
      // Enrich invoices with missing fields (amount from payment, issuedDate from booking)
      invoicesWithAmount = await Promise.all(
        invoicesWithAmount.map(async (invoice) => {
          console.log(`📌 Processing invoice ${invoice.invoiceId}:`, { 
            amount: invoice.amount, 
            issuedDate: invoice.issuedDate,
            paymentId: invoice.paymentId,
            bookingId: invoice.bookingId,
            keys: Object.keys(invoice)
          });
          
          let enrichedInvoice = { ...invoice };
          
          // Fetch amount from Payment API if missing
          if ((!enrichedInvoice.amount || enrichedInvoice.amount === 0) && invoice.paymentId) {
            try {
              console.log(`🔵 Fetching payment ${invoice.paymentId} for amount...`);
              const payment = await paymentApi.getPaymentById(invoice.paymentId);
              console.log(`💳 Payment data for ${invoice.paymentId}:`, {
                keys: Object.keys(payment || {}),
                amount: payment?.amount,
                totalAmount: payment?.totalAmount,
                depositAmount: payment?.depositAmount,
              });
              
              if (payment) {
                const amount = payment?.amount || payment?.totalAmount || payment?.depositAmount || 0;
                if (amount > 0) {
                  console.log(`💰 Found amount for ${invoice.invoiceId}: ${amount} from payment`);
                  enrichedInvoice.amount = amount;
                }
              }
            } catch (err) {
              console.error('❌ Error fetching payment:');
              console.error('   Invoice ID:', invoice.invoiceId);
              console.error('   Payment ID:', invoice.paymentId);
              console.error('   Error:', err.message);
            }
          }
          
          // Fallback: Try booking if payment didn't have amount
          if ((!enrichedInvoice.amount || enrichedInvoice.amount === 0) && invoice.bookingId) {
            try {
              console.log(`🔵 Fetching booking ${invoice.bookingId} for amount fallback...`);
              const booking = await bookingApi.getBookingById(invoice.bookingId);
              console.log(`🏨 Booking data for ${invoice.bookingId}:`, {
                keys: Object.keys(booking || {}),
                totalPrice: booking?.totalPrice,
                tourPrice: booking?.tourPrice,
                createdAt: booking?.createdAt,
              });
              
              // Try to get amount from booking
              if (!enrichedInvoice.amount || enrichedInvoice.amount === 0) {
                const amount = booking?.totalPrice || booking?.tourPrice || 0;
                if (amount > 0) {
                  console.log(`💰 Found amount for ${invoice.invoiceId}: ${amount} from booking`);
                  enrichedInvoice.amount = amount;
                }
              }
              
              // Get issuedDate from booking createdAt if missing
              if (!enrichedInvoice.issuedDate && booking?.createdAt) {
                console.log(`📅 Using booking.createdAt as issuedDate: ${booking.createdAt}`);
                enrichedInvoice.issuedDate = booking.createdAt;
              }
            } catch (err) {
              console.error('❌ Error fetching booking:');
              console.error('   Invoice ID:', invoice.invoiceId);
              console.error('   Booking ID:', invoice.bookingId);
              console.error('   Error:', err.message);
            }
          }
          
          // Validate final values
          if (!enrichedInvoice.amount || enrichedInvoice.amount === 0) {
            console.warn(`⚠️ Invoice ${invoice.invoiceId} missing amount - paymentId: ${invoice.paymentId}, bookingId: ${invoice.bookingId}`);
          } else {
            console.log(`✅ Amount enriched for ${invoice.invoiceId}: ${enrichedInvoice.amount}`);
          }
          
          if (!enrichedInvoice.issuedDate) {
            console.warn(`⚠️ Invoice ${invoice.invoiceId} missing issuedDate`);
          } else {
            try {
              const dateObj = new Date(enrichedInvoice.issuedDate);
              if (!isNaN(dateObj.getTime())) {
                console.log(`✅ issuedDate for ${invoice.invoiceId}:`, dateObj.toLocaleDateString('vi-VN'));
              }
            } catch (err) {
              console.error(`❌ Error parsing issuedDate for ${invoice.invoiceId}:`, err.message);
            }
          }
          
          return enrichedInvoice;
        })
      );
      
      setInvoices(invoicesWithAmount);
    } catch (error) {
      console.error('❌ Error loading invoices:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error message:', error.message);
      console.error('❌ Error status:', error.response?.status);
      toast?.showToast('❌ Không thể tải danh sách hóa đơn', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadBookingInfo = async (bookingId) => {
    try {
      console.log('🔵 Loading booking info for:', bookingId);
      const booking = await bookingApi.getBookingById(bookingId);
      console.log('✅ Booking info loaded:', booking);
      console.log('📋 Booking fields:', {
        createdAt: booking?.createdAt,
        updatedAt: booking?.updatedAt,
        bookingDate: booking?.bookingDate,
        totalPrice: booking?.totalPrice,
        allKeys: Object.keys(booking || {})
      });
      setBookingInfo(booking);
    } catch (error) {
      console.error('❌ Error loading booking info:', error);
      console.error('❌ Booking ID:', bookingId);
      console.error('❌ Error response:', error.response?.data);
    }
  };

  const handleViewDetails = async (invoice) => {
    console.log('🔵 Viewing invoice details:', invoice);
    console.log('📋 Invoice fields:', {
      amount: invoice.amount,
      issuedDate: invoice.issuedDate,
      invoiceId: invoice.invoiceId,
      bookingId: invoice.bookingId,
      paymentId: invoice.paymentId,
      allKeys: Object.keys(invoice)
    });
    setSelectedInvoice(invoice);
    if (invoice.bookingId) {
      console.log('📋 Loading booking info...');
      await loadBookingInfo(invoice.bookingId);
    }
    setShowDetailModal(true);
  };

  const handleDownloadPdf = async (invoiceId) => {
    try {
      console.log('🔵 Downloading PDF for invoice:', invoiceId);
      setActionLoading(true);
      const blob = await invoiceApi.exportInvoicePdf(invoiceId);
      console.log('✅ PDF downloaded, blob size:', blob.size);
      invoiceApi.downloadFile(blob, `invoice-${invoiceId}.pdf`);
      toast?.showToast('✅ Đã tải xuống hóa đơn', 'success');
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      console.error('❌ Invoice ID:', invoiceId);
      console.error('❌ Error response:', error.response?.data);
      toast?.showToast('❌ Không thể tải xuống hóa đơn', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResendEmail = async (invoiceId) => {
    try {
      console.log('🔵 Resending invoice email:', invoiceId);
      setActionLoading(true);
      await invoiceApi.resendInvoiceEmail(invoiceId);
      console.log('✅ Email sent successfully');
      toast?.showToast('✅ Đã gửi lại email hóa đơn', 'success');
      loadInvoices(); // Reload to update status
    } catch (error) {
      console.error('❌ Error resending email:', error);
      console.error('❌ Invoice ID:', invoiceId);
      console.error('❌ Error response:', error.response?.data);
      toast?.showToast('❌ Không thể gửi lại email', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter invoices
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch =
      !searchTerm ||
      invoice.invoiceId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.bookingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: invoices.length,
    pending: invoices.filter(inv => inv.status === 'PENDING').length,
    sent: invoices.filter(inv => inv.status === 'SENT').length,
    paid: invoices.filter(inv => inv.status === 'PAID').length,
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: { label: '⏳ Chờ gửi', bg: '#fff3cd', color: '#856404' },
      SENT: { label: '📧 Đã gửi', bg: '#d1ecf1', color: '#0c5460' },
      PAID: { label: '✅ Đã thanh toán', bg: '#d4edda', color: '#155724' },
    };
    const config = statusMap[status] || { label: status, bg: '#e2e3e5', color: '#383d41' };
    return config;
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '30px', color: '#0B1C3D', fontWeight: '600' }}>
          📄 Quản lý Hóa đơn
        </h1>

        {/* STATS CARDS */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '30px'
        }}>
          {[
            { label: 'Tổng hóa đơn', value: stats.total, icon: '📋', color: '#0B1C3D' },
            { label: 'Chờ gửi', value: stats.pending, icon: '⏳', color: '#ff9800' },
            { label: 'Đã gửi', value: stats.sent, icon: '📧', color: '#2196f3' },
            { label: 'Đã thanh toán', value: stats.paid, icon: '✅', color: '#4caf50' },
          ].map((stat, idx) => (
            <div key={idx} style={{
              background: 'white',
              padding: '24px',
              borderRadius: '8px',
              border: `2px solid ${stat.color}20`,
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
              <div>
                <div style={{ fontSize: '12px', color: '#999' }}>{stat.label}</div>
                <div style={{ fontSize: '28px', fontWeight: '700', color: stat.color }}>
                  {stat.value}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FILTERS & SEARCH */}
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <input
            type="text"
            placeholder="🔍 Tìm kiếm hóa đơn, booking, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '10px 16px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              fontSize: '13px',
              fontFamily: 'inherit'
            }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '10px 16px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              fontSize: '13px',
              fontFamily: 'inherit',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">⏳ Chờ gửi</option>
            <option value="SENT">📧 Đã gửi</option>
            <option value="PAID">✅ Đã thanh toán</option>
          </select>
          <button
            onClick={loadInvoices}
            style={{
              padding: '10px 16px',
              background: '#0E7C6E',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            🔄 Làm mới
          </button>
        </div>

        {/* INVOICES TABLE */}
        <div style={{
          background: 'white',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '1px solid #e0e0e0'
        }}>
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#999' }}>
              ⏳ Đang tải danh sách hóa đơn...
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#999' }}>
              📭 Không tìm thấy hóa đơn nào
              {console.log('📊 Invoices data:', invoices, 'Filtered:', filteredInvoices, 'Search:', searchTerm, 'Status:', statusFilter)}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #e0e0e0' }}>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#0B1C3D' }}>
                      Mã Hóa đơn
                    </th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#0B1C3D' }}>
                      Booking
                    </th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#0B1C3D' }}>
                      Khách hàng
                    </th>
                    <th style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#0B1C3D' }}>
                      Số tiền
                    </th>
                    <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#0B1C3D' }}>
                      Trạng thái
                    </th>
                    <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#0B1C3D' }}>
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice, idx) => {
                    const statusConfig = getStatusBadge(invoice.status);
                    console.log(`📋 Rendering invoice #${idx}:`, invoice);
                    return (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid #e0e0e0',
                          ':hover': { background: '#fafafa' }
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '16px', fontWeight: '600', color: '#0E7C6E' }}>
                          {invoice.invoiceId}
                        </td>
                        <td style={{ padding: '16px', color: '#666' }}>
                          {invoice.bookingId}
                        </td>
                        <td style={{ padding: '16px', color: '#666' }}>
                          <div>{invoice.customerName}</div>
                          <div style={{ fontSize: '11px', color: '#999' }}>{invoice.customerEmail}</div>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#0B1C3D' }}>
                          {(() => {
                            const amount = invoice.amount || 0;
                            if (!amount || amount === 0) {
                              console.warn('⚠️ Amount missing or zero for invoice in table:', invoice.invoiceId);
                              return '⚠️ N/A';
                            }
                            return fmt(amount);
                          })()}
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <div style={{
                            display: 'inline-block',
                            padding: '6px 12px',
                            background: statusConfig.bg,
                            color: statusConfig.color,
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '500'
                          }}>
                            {statusConfig.label}
                          </div>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleViewDetails(invoice)}
                              title="Xem chi tiết"
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '16px',
                                padding: '4px 8px'
                              }}
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => handleDownloadPdf(invoice.invoiceId)}
                              disabled={actionLoading}
                              title="Tải PDF"
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: actionLoading ? 'not-allowed' : 'pointer',
                                fontSize: '16px',
                                padding: '4px 8px',
                                opacity: actionLoading ? 0.5 : 1
                              }}
                            >
                              📥
                            </button>
                            <button
                              onClick={() => handleResendEmail(invoice.invoiceId)}
                              disabled={actionLoading}
                              title="Gửi lại email"
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: actionLoading ? 'not-allowed' : 'pointer',
                                fontSize: '16px',
                                padding: '4px 8px',
                                opacity: actionLoading ? 0.5 : 1
                              }}
                            >
                              📧
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* DETAIL MODAL */}
        {showDetailModal && selectedInvoice && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '8px',
            padding: '40px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#0B1C3D', fontWeight: '600' }}>
              Chi tiết Hóa đơn
            </h2>

            <div style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                  MÃ HÓA ĐƠN
                </div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#0B1C3D' }}>
                  {selectedInvoice.invoiceId}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    BOOKING ID
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {selectedInvoice.bookingId}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    TRẠNG THÁI
                  </div>
                  <div style={{
                    display: 'inline-block',
                    padding: '6px 12px',
                    ...(() => {
                      const config = getStatusBadge(selectedInvoice.status);
                      return { background: config.bg, color: config.color, borderRadius: '4px', fontSize: '12px', fontWeight: '500' };
                    })()
                  }}>
                    {getStatusBadge(selectedInvoice.status).label}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                  THÔNG TIN KHÁCH HÀNG
                </div>
                <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                  <div><strong>{selectedInvoice.customerName}</strong></div>
                  <div>{selectedInvoice.customerEmail}</div>
                  <div style={{ fontSize: '12px', color: '#999' }}>{selectedInvoice.customerPhone}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    SỐ TIỀN
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#0E7C6E' }}>
                    {(() => {
                      console.log('💰 Rendering amount for invoice', selectedInvoice.invoiceId, ':', selectedInvoice.amount);
                      console.log('   Available sources:', {
                        amount: selectedInvoice.amount,
                        bookingTotalPrice: bookingInfo?.totalPrice,
                        paymentId: selectedInvoice.paymentId,
                      });
                      
                      // Try invoice amount first
                      let displayAmount = selectedInvoice.amount;
                      
                      // Fallback to booking totalPrice
                      if ((!displayAmount || displayAmount === 0) && bookingInfo?.totalPrice) {
                        console.log('💡 Using booking.totalPrice:', bookingInfo.totalPrice);
                        displayAmount = bookingInfo.totalPrice;
                      }
                      
                      // If still no amount, show message
                      if (!displayAmount || displayAmount === 0) {
                        console.error('❌ Amount is missing for invoice:', selectedInvoice.invoiceId);
                        console.error('   Try fetching from payment API with paymentId:', selectedInvoice.paymentId);
                        return '⚠️ Chưa có dữ liệu (Check payment API)';
                      }
                      return fmt(displayAmount);
                    })()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    NGÀY PHÁT HÀNH
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {(() => {
                      try {
                        console.log('📅 Rendering issuedDate for invoice', selectedInvoice.invoiceId, ':', selectedInvoice.issuedDate);
                        console.log('   Available date values:', {
                          issuedDate: selectedInvoice.issuedDate,
                          bookingCreatedAt: bookingInfo?.createdAt,
                          bookingUpdatedAt: bookingInfo?.updatedAt,
                          bookingDate: bookingInfo?.bookingDate,
                        });
                        
                        let displayDate = selectedInvoice.issuedDate;
                        
                        // Fallback to booking createdAt
                        if (!displayDate && bookingInfo?.createdAt) {
                          console.log('💡 Using booking.createdAt as date:', bookingInfo.createdAt);
                          displayDate = bookingInfo.createdAt;
                        }
                        
                        if (!displayDate) {
                          console.error('❌ issuedDate is missing for invoice:', selectedInvoice.invoiceId);
                          return '⚠️ Chưa có dữ liệu';
                        }
                        
                        const dateObj = new Date(displayDate);
                        if (isNaN(dateObj.getTime())) {
                          console.error('❌ Invalid issuedDate format for invoice:', selectedInvoice.invoiceId, displayDate);
                          return '⚠️ Định dạng ngày không hợp lệ';
                        }
                        console.log('✅ issuedDate valid:', dateObj.toLocaleDateString('vi-VN'));
                        return dateObj.toLocaleDateString('vi-VN');
                      } catch (err) {
                        console.error('❌ Error rendering issuedDate:', err.message);
                        return '⚠️ Lỗi xử lý ngày';
                      }
                    })()}
                  </div>
                </div>
              </div>

              {selectedInvoice.paidDate && (
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    NGÀY THANH TOÁN
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {new Date(selectedInvoice.paidDate).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              )}

              {selectedInvoice.sentDate && (
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    NGÀY GỬI EMAIL
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {new Date(selectedInvoice.sentDate).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              )}

              {selectedInvoice.description && (
                <div>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', marginBottom: '4px' }}>
                    GHI CHÚ
                  </div>
                  <div style={{ fontSize: '14px', color: '#666', whiteSpace: 'pre-wrap' }}>
                    {selectedInvoice.description}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid #e0e0e0', paddingTop: '20px' }}>
              <button
                onClick={() => handleDownloadPdf(selectedInvoice.invoiceId)}
                disabled={actionLoading}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#0E7C6E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  opacity: actionLoading ? 0.7 : 1
                }}
              >
                📥 Tải PDF
              </button>
              <button
                onClick={() => handleResendEmail(selectedInvoice.invoiceId)}
                disabled={actionLoading}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#2196f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  opacity: actionLoading ? 0.7 : 1
                }}
              >
                📧 Gửi lại Email
              </button>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#f0f0f0',
                  color: '#333',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
