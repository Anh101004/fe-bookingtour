import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import * as invoiceApi from '@/services/api/invoiceApi';
import { fmt } from '@/utils/formatting';
import PageWrapper from '@/components/layout/PageWrapper';
import '@/styles/global.css';

/**
 * Payment Page Component - Handle payment for tour bookings
 */
export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState(null);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [paymentType, setPaymentType] = useState(location.state?.paymentType || 'DEPOSIT');
  const [paymentAmount, setPaymentAmount] = useState(location.state?.amount || 0);
  const [createdPayment, setCreatedPayment] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');

  const [paymentData, setPaymentData] = useState({
    amount: paymentAmount,
    method: 'BANK_TRANSFER',
    paymentType: paymentType,
  });

  // Load booking and payment info
  useEffect(() => {
    loadData();
  }, [bookingId]);

  // When payment is created successfully, send invoice email after a delay
  useEffect(() => {
    if (createdPayment && bookingId) {
      console.log('[PaymentPage] Payment created, triggering invoice email sending...');
      
      // Wait 2 seconds for backend to generate invoice
      const timer = setTimeout(async () => {
        try {
          console.log('[PaymentPage] Fetching invoices for booking:', bookingId);
          const invoices = await invoiceApi.getInvoicesByBooking(bookingId);
          
          if (invoices && invoices.length > 0) {
            console.log('[PaymentPage] Found invoices, attempting to resend email');
            // Try to resend the first invoice (most recent one)
            const latestInvoice = invoices[invoices.length - 1];
            await invoiceApi.resendInvoiceEmail(latestInvoice.invoiceId);
            console.log('[PaymentPage] Invoice email sent successfully');
          } else {
            console.warn('[PaymentPage] No invoices found yet');
          }
        } catch (err) {
          console.warn('[PaymentPage] Error sending invoice email:', err);
          // Don't show error to user as payment was already successful
        }
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [createdPayment, bookingId]);

  // Update paymentAmount when paymentSummary or paymentType changes
  useEffect(() => {
    if (paymentSummary) {
      let amount = 0;
      if (paymentType === 'DEPOSIT') {
        amount = Math.round(paymentSummary.depositAmount || 0);
      } else if (paymentType === 'FULL') {
        amount = Math.round(paymentSummary.totalAmount || 0);
      } else if (paymentType === 'REMAINING') {
        amount = Math.round(paymentSummary.remainingAmount || 0);
      }
      console.log('[PaymentPage useEffect] paymentType:', paymentType, 'amount:', amount);
      setPaymentAmount(amount);
      setPaymentData(prev => ({
        ...prev,
        amount: amount
      }));
    }
  }, [paymentSummary, paymentType]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const bookingDetail = await bookingApi.getMyBookingById(bookingId);
      setBooking(bookingDetail);
      console.log('Booking:', bookingDetail);

      const summary = await paymentApi.getPaymentSummary(bookingId);
      setPaymentSummary(summary);
      console.log('Payment summary:', summary);

      // Use paymentType from location.state if provided (from tour detail page)
      const passedPaymentType = location.state?.paymentType;
      
      if (passedPaymentType) {
        // Use the payment type passed from tour detail page
        setPaymentType(passedPaymentType);
        let amount = 0;
        if (passedPaymentType === 'DEPOSIT') {
          amount = Math.round(summary?.depositAmount || 0);
        } else if (passedPaymentType === 'FULL') {
          amount = Math.round(summary?.totalAmount || 0);
        } else if (passedPaymentType === 'REMAINING') {
          amount = Math.round(summary?.remainingAmount || 0);
        }
        setPaymentAmount(amount);
        setPaymentData(prev => ({
          ...prev,
          amount: amount,
          paymentType: passedPaymentType
        }));
      } else {
        // Fallback: determine payment type from payment status
        const isDepositPaid = summary?.paymentStatus === 'DEPOSITED' || summary?.paymentStatus === 'FULLY_PAID';
        
        if (isDepositPaid) {
          // If deposit paid, show remaining amount
          const remainingAmt = summary?.remainingAmount || 0;
          setPaymentData(prev => ({
            ...prev,
            amount: Math.round(remainingAmt),
            paymentType: 'REMAINING'
          }));
          setPaymentType('REMAINING');
          setPaymentAmount(Math.round(remainingAmt));
        } else if (summary?.depositAmount) {
          // Otherwise show deposit amount
          const depositAmt = Math.round(summary.depositAmount);
          setPaymentData(prev => ({
            ...prev,
            amount: depositAmt,
            paymentType: 'DEPOSIT'
          }));
          setPaymentType('DEPOSIT');
          setPaymentAmount(depositAmt);
        }
      }
    } catch (err) {
      console.error('Failed to load payment data:', err);
      setError('❌ Không thể tải thông tin thanh toán: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayment = async () => {
    if (!paymentData.amount || paymentData.amount <= 0) {
      setError('Vui lòng chọn số tiền thanh toán');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const paymentRequest = {
        bookingId,
        amount: paymentData.amount,
        paymentMethod: paymentMethod,  // Use selected method, not default
        paymentType: paymentData.paymentType
      };

      console.log('Creating payment:', paymentRequest);
      const result = await paymentApi.createPayment(paymentRequest);
      console.log('Payment created:', result);
      
      setCreatedPayment(result);
      setStep(4);
    } catch (err) {
      console.error('Payment error:', err);
      const errorMsg = err.response?.data?.message || 
                      err.response?.data?.error || 
                      err.message || 
                      'Lỗi thanh toán không xác định';
      setError('❌ ' + errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  if (!booking || !paymentSummary) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>Không tìm thấy thông tin</p>
        <button className="btn-auth" onClick={() => navigate('/profile')} style={{ marginTop: 20 }}>
          ← Quay lại
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 20px 40px' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '30px', marginTop: '0', color: '#0B1C3D', fontWeight: '600', display: 'block' }}>💳 Thanh toán</h1>

      {/* STEPS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
        {[
          { n: 1, label: 'Chọn số tiền' },
          { n: 2, label: 'Chọn phương thức' },
          { n: 3, label: 'Xác nhận' }
        ].map((s, i) => (
          <div key={s.n} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: s.n < step ? '#0E7C6E' : s.n === step ? '#0B1C3D' : '#e0e0e0',
              color: 'white',
              fontWeight: '600',
              fontSize: '14px'
            }}>
              {s.n < step ? '✓' : s.n}
            </div>
            <span style={{ marginLeft: '10px', color: s.n <= step ? '#0B1C3D' : '#999', fontWeight: s.n === step ? '600' : '400' }}>
              {s.label}
            </span>
            {i < 2 && (
              <div style={{
                flex: 1,
                height: '2px',
                background: s.n < step ? '#0E7C6E' : '#e0e0e0',
                margin: '0 10px'
              }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* MAIN CONTENT */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
          {error && (
            <div style={{
              marginBottom: '20px',
              padding: '12px 16px',
              background: '#fee',
              border: '1px solid #fcc',
              borderRadius: '6px',
              color: '#c33',
              fontSize: '13px'
            }}>
              {error}
            </div>
          )}
          
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Chọn số tiền thanh toán</h2>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#999', marginBottom: '6px' }}>TỔNG TIỀN CẦN THANH TOÁN</div>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: '#0B1C3D' }}>
                    {fmt(paymentSummary.totalAmount)}
                  </div>
                </div>
              </div>

              {/* PAYMENT AMOUNT - FIXED (not selectable) */}
              <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e0e0e0' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '12px', color: '#0B1C3D' }}>
                  Loại thanh toán:
                </div>
                
                {paymentType === 'DEPOSIT' && (
                  <div style={{
                    border: '2px solid #0E7C6E',
                    padding: '12px',
                    borderRadius: '6px',
                    background: 'rgba(14,124,110,0.05)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#0B1C3D' }}>🎫 Thanh toán cọc (30%)</div>
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          Thanh toán đặt cọc, còn lại trả trước ngày khởi hành 3 ngày
                        </div>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: '#0E7C6E' }}>
                        {fmt(paymentSummary.depositAmount)}
                      </div>
                    </div>
                  </div>
                )}

                {paymentType === 'FULL' && (
                  <div style={{
                    border: '2px solid #0E7C6E',
                    padding: '12px',
                    borderRadius: '6px',
                    background: 'rgba(14,124,110,0.05)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#0B1C3D' }}>✅ Thanh toán toàn bộ (100%)</div>
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          Thanh toán hết toàn bộ số tiền của tour ngay
                        </div>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: '#0E7C6E' }}>
                        {fmt(paymentSummary.totalAmount)}
                      </div>
                    </div>
                  </div>
                )}

                {paymentType === 'REMAINING' && (
                  <div style={{
                    border: '2px solid #0E7C6E',
                    padding: '12px',
                    borderRadius: '6px',
                    background: 'rgba(14,124,110,0.05)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#0B1C3D' }}>💳 Thanh toán phần còn lại</div>
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          Thanh toán số tiền còn lại của tour
                        </div>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: '#e74c3c' }}>
                        {fmt(paymentSummary.remainingAmount)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setStep(2)}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#0E7C6E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Tiếp tục →
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Chọn phương thức thanh toán</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: '20px' }}>
                {[
                  { id: 'BANK_TRANSFER', icon: '🏦', label: 'Chuyển khoản ngân hàng' },
                  { id: 'CREDIT_CARD', icon: '💳', label: 'Thẻ tín dụng / Ghi nợ' },
                  { id: 'E_WALLET', icon: '📱', label: 'Ví điện tử (MoMo, ZaloPay)' },
                  { id: 'CASH', icon: '💵', label: 'Tiền mặt tại văn phòng' }
                ].map(m => (
                  <div
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    style={{
                      border: paymentMethod === m.id ? '2px solid #0E7C6E' : '1px solid #e0e0e0',
                      padding: '14px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: paymentMethod === m.id ? 'rgba(14,124,110,0.05)' : 'white'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{m.icon}</span>
                    <div>
                      <div style={{ fontWeight: '600', color: '#0B1C3D' }}>{m.label}</div>
                    </div>
                    {paymentMethod === m.id && <span style={{ marginLeft: 'auto', color: '#0E7C6E' }}>✓</span>}
                  </div>
                ))}
              </div>

              {paymentMethod === 'BANK_TRANSFER' && (
                <div style={{ background: '#f9f9f9', padding: '16px', borderRadius: '6px', marginBottom: '20px', fontSize: '13px' }}>
                  <div style={{ fontWeight: '600', marginBottom: '10px', color: '#0B1C3D' }}>Thông tin chuyển khoản:</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px dashed #ddd' }}>
                    <span>Ngân hàng:</span>
                    <span style={{ fontWeight: '600' }}>Vietcombank</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px dashed #ddd' }}>
                    <span>Tên tài khoản:</span>
                    <span style={{ fontWeight: '600' }}>VIETTRAVEL</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px dashed #ddd' }}>
                    <span>Số tài khoản:</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: '600' }}>0123456789</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0E7C6E', fontWeight: '600' }}>
                    <span>Nội dung:</span>
                    <span>{paymentSummary.bookingCode}</span>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setStep(1)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'white',
                    color: '#0B1C3D',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ← Quay lại
                </button>
                <button
                  onClick={() => handleSubmitPayment()}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#0E7C6E',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: submitting ? 0.7 : 1
                  }}
                >
                  {submitting ? 'Đang xử lý...' : 'Xác nhận thanh toán →'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
              <h2 style={{ fontSize: '24px', marginBottom: '10px', color: '#0E7C6E' }}>
                Yêu cầu thanh toán đã được gửi
              </h2>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '30px', lineHeight: '1.6' }}>
                Yêu cầu thanh toán {fmt(paymentAmount)} của bạn đã được gửi đến quản lý.<br />
                Vui lòng chờ xác nhận từ nhân viên trong vòng 2 giờ làm việc.
              </p>
              <button
                onClick={() => navigate('/profile?tab=bookings')}
                style={{
                  padding: '12px 32px',
                  background: '#0E7C6E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Quay lại trang đặt tour
              </button>
            </div>
          )}

          {step === 4 && createdPayment && (
            <div style={{ padding: '30px 20px' }}>
              <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>💳</div>
                <h2 style={{ fontSize: '24px', marginBottom: '10px', color: '#0E7C6E' }}>
                  Thanh toán thành công!
                </h2>
                <p style={{ fontSize: '14px', color: '#666' }}>
                  Mã giao dịch: <strong>{createdPayment.paymentId || createdPayment.id}</strong>
                </p>
              </div>

              {/* PAYMENT METHOD INSTRUCTIONS */}
              <div style={{ marginBottom: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>
                  📋 Hướng dẫn thanh toán ({paymentMethod})
                </h3>

                {paymentMethod === 'BANK_TRANSFER' && (
                  <div style={{ lineHeight: '2' }}>
                    <div><strong>Ngân hàng:</strong> MB Bank</div>
                    <div><strong>Số tài khoản:</strong> 0123456789</div>
                    <div><strong>Tên tài khoản:</strong> BOOKINGTOUR CO., LTD</div>
                    <div style={{ marginTop: '12px', padding: '12px', background: 'white', borderRadius: '4px', fontSize: '12px', fontFamily: 'monospace' }}>
                      <strong>Nội dung chuyển khoản:</strong><br />
                      {createdPayment.paymentId?.substring(0, 8) || 'PAYMENT'}-{booking?.bookingCode}
                    </div>
                  </div>
                )}

                {paymentMethod === 'E_WALLET' && (
                  <div>
                    <p style={{ marginBottom: '12px' }}>
                      Quét mã QR dưới đây hoặc sử dụng mã thanh toán:
                    </p>
                    <div style={{ textAlign: 'center', padding: '20px', background: 'white', borderRadius: '6px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '36px', fontWeight: '700', color: '#0E7C6E', letterSpacing: '2px' }}>
                        {(createdPayment.paymentId || 'PAY').substring(0, 10).toUpperCase()}
                      </div>
                      <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>Mã thanh toán</p>
                    </div>
                    <p style={{ fontSize: '12px', color: '#666' }}>
                      Chuyển đến: <strong>bookingtour@momo</strong> hoặc <strong>bookingtour@zalopay</strong>
                    </p>
                  </div>
                )}

                {paymentMethod === 'CREDIT_CARD' && (
                  <div>
                    <p style={{ marginBottom: '12px' }}>
                      Bấm nút dưới để hoàn tất thanh toán bằng thẻ:
                    </p>
                    <button style={{
                      width: '100%',
                      padding: '12px',
                      background: '#0E7C6E',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      marginBottom: '12px'
                    }}>
                      💳 Thanh toán bằng thẻ tín dụng
                    </button>
                  </div>
                )}

                {paymentMethod === 'CASH' && (
                  <div>
                    <p style={{ marginBottom: '12px' }}>
                      Vui lòng đến địa chỉ dưới để thanh toán tiền mặt:
                    </p>
                    <div style={{ padding: '12px', background: 'white', borderRadius: '4px' }}>
                      <strong>Địa chỉ:</strong> 123 Đường ABC, Quận 1, TP.HCM<br />
                      <strong>Giờ làm việc:</strong> 9:00 - 18:00 (Thứ 2 - Thứ 7)<br />
                      <strong>Liên hệ:</strong> 0901.234.567
                    </div>
                  </div>
                )}
              </div>

              {/* IMPORTANT NOTE */}
              <div style={{ padding: '16px', background: '#ffe8e8', border: '1px solid #ffcccc', borderRadius: '6px', marginBottom: '20px' }}>
                <p style={{ fontSize: '13px', color: '#c33', margin: 0 }}>
                  ⚠️ <strong>Lưu ý:</strong> Vui lòng hoàn thành thanh toán trong vòng 24 giờ. Hệ thống sẽ tự động xác nhận sau 30 phút.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setStep(3)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'white',
                    color: '#0B1C3D',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ← Quay lại
                </button>
                <button
                  onClick={() => navigate('/profile?tab=bookings')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#0E7C6E',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ✓ Tôi đã thanh toán
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR - ORDER SUMMARY */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e0e0e0', height: 'fit-content' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Tóm tắt</h3>
          
          <div style={{ fontSize: '13px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid #e0e0e0' }}>
              <span style={{ color: '#666' }}>Tổng tiền:</span>
              <span style={{ fontWeight: '600' }}>{fmt(paymentSummary.totalAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid #e0e0e0' }}>
              <span style={{ color: '#666' }}>Đã thanh toán:</span>
              <span style={{ fontWeight: '600', color: '#0E7C6E' }}>{fmt(paymentSummary.paidAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid #e0e0e0' }}>
              <span style={{ color: '#666' }}>Còn lại:</span>
              <span style={{ fontWeight: '600', color: '#e74c3c' }}>
                {fmt(paymentType === 'FULL' ? 0 : (paymentType === 'DEPOSIT' ? paymentSummary.remainingAmount : 0))}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '600', color: '#0B1C3D' }}>
              <span>Thanh toán ngay:</span>
              <span style={{ color: '#0E7C6E', fontSize: '16px' }}>{fmt(paymentAmount)}</span>
            </div>
          </div>

          <div style={{ background: '#f0f7ff', padding: '12px', borderRadius: '6px', fontSize: '12px', color: '#0066cc', lineHeight: '1.6' }}>
            ℹ️ Thanh toán được xác nhận sau 2 giờ làm việc. Booking của bạn sẽ được cập nhật tự động.
          </div>
        </div>
      </div>
    </div>
  );
}
