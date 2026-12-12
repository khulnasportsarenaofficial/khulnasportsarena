import React from 'react'
import { GOOGLE_MAPS_URL } from '@/components/Map'

const refundAndCancellation = () => {
  return (
    <>
        <section className='legal'>
            <div className="container">
                <h3 className='primary-heading legal__heading'>Refund and Cancellation policy</h3>
                <div className='legal__content'>
                  <h4>Khulna Sports Arena — Cancellation & Refund Policy</h4>
                  <p>This policy applies to all football/sports turf slot bookings made via our website or official helpline/WhatsApp. By confirming a slot with an advance payment to our bKash Merchant account, customers agree to the terms below.</p>
                  <ol>
                    <li>
                      Cancellation & Refund Timeline <br />
                      Refund eligibility is strictly determined by how far in advance written notice is received prior to the scheduled slot start time:
                      <ul>
                        <li>7 Days or more before slot: 100% Refund (Full advance refunded)</li>
                        <li>4 Days to 7 Days before slot: 75% Refund (25% cancellation charge retained)</li>
                        <li>72 Hours to 4 Days before slot: 50% Refund (50% cancellation charge retained)</li>
                        <li>48 Hours to 72 Hours before slot: 25% Refund (75% cancellation charge retained)</li>
                        <li>Less than 48 Hours before slot: No Refund (0% — advance fully forfeited)</li>
                      </ul>
                    </li>
                    <li>
                      Rescheduling & No-Show Terms
                      <ul>
                        <li>Rescheduling: Any slot reschedule request must comply with the notice timeline above. Requests placed less than 48 hours prior to the match are considered late cancellations (no reschedule/no refund).</li>
                        <li>No-Show: Failure to arrive at the venue for the booked slot results in 100% forfeiture of the advance.</li>
                        <li>Weather & Pitch Conditions: Our turf features an all-weather drainage surface designed for play during normal rain. In cases of extreme weather (e.g., severe lightning/storms) or venue maintenance closures, management will offer a free slot reschedule or a 100% full refund.</li>
                      </ul>
                    </li>
                    <li>
                      Refund Settlement Process
                      <ul>
                        <li>Source Account: Approved refunds will only be sent back to the original payment source (e.g., sender bKash number).</li>
                        <li>Settlement Timeline: Refunds are reviewed and processed within 24 to 48 business hours.</li>
                        <li>No Cash Refund: No cash refunds are handed out at the turf counter for online/merchant transactions.</li>
                      </ul>
                    </li>
                    <li>
                      Contact for Cancellation <br />
                      To cancel or reschedule, customers must immediately send their Booking Name, Slot Date/Time, and bKash TrxID to:
                      <ul>
                        <li>Hotline / WhatsApp: <a href="tel:01355328863">+880 1355-328863</a></li>
                        <li>Email: <a href="mailto:khulnasportsarena@gmail.com">khulnasportsarena@gmail.com</a></li>
                        <li>Address: <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">Khulna Sports Arena, Khulna Zero Point</a></li>
                      </ul>
                    </li>
                  </ol>
                </div>
            </div>
        </section>
    </>
  )
}

export default refundAndCancellation