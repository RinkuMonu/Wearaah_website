import { useState } from 'react';
import { FaHeadset, FaChevronDown } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const SupportAccordion = ({ isOpenGrid = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const supportTopics = [
    {
      title: 'Orders and delivery',
      description: 'Ask about order status, tracking updates, or delivery concerns.',
    },
    {
      title: 'Returns and refunds',
      description: 'Get help with return or exchange requests and refund updates.',
    },
    {
      title: 'Product or order issue',
      description: 'Report an incorrect, damaged, missing, or quality-related item.',
    },
    {
      title: 'Payments and account',
      description: 'Get help with payment issues, account access, or checkout questions.',
    },
  ];

  return (
    <div className={`relative ${isOpenGrid ? 'md:col-span-1' : ''}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="support-complaint-content"
        className="group flex items-center py-4 rounded-2xl justify-between px-5 w-full bg-white border border-gray-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-300 cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <FaHeadset className="text-xl text-[#102A55] transition-colors" />
          <span className="font-semibold text-sm text-neutral-900">
            Help / Complaint
          </span>
        </div>
        <FaChevronDown 
          className={`text-sm text-[#102A55] transition-all duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`} 
        />
      </button>

      <div 
        id="support-complaint-content"
        className={`overflow-hidden transition-all duration-500 ease-in-out bg-white rounded-2xl shadow-sm ${
          isOpen 
          ? 'max-h-[900px] opacity-100 mt-4 border border-gray-200' 
            : 'max-h-0 opacity-0 border-0'
        }`}
      >
        <div className="p-5 sm:p-6 space-y-5">
          <div>
          <h4 className="font-bold text-lg text-neutral-900">
            How can we help?
          </h4>
          <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
            Choose a topic below, or contact our team to report a problem or
            share feedback.
          </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
          {supportTopics.map((topic) => (
            <li
              key={topic.title}
              className="rounded-xl border border-gray-200 bg-[#F8FAFC] p-4"
            >
              <h5 className="text-sm font-semibold text-[#102A55]">
                {topic.title}
              </h5>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                {topic.description}
              </p>
            </li>
          ))}
          </ul>

          <div className="rounded-xl border border-[#102A55]/10 bg-[#F0F5FC] p-4">
          <h5 className="text-sm font-semibold text-[#102A55]">
            Raising a complaint?
          </h5>
          <p className="mt-1 text-xs leading-relaxed text-neutral-700">
            Include your order ID (if applicable), the email or phone number
            on your account, and a short description of the issue. Please
            never share your password, OTP, or full card details.
          </p>
          </div>

          <Link
          to="/contact-us"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102A55] px-4 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#0A1D3D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A55]"
          >
          <FaHeadset aria-hidden="true" />
          Contact Customer Care
          </Link>
        </div>
      </div>
    </div>
  );
};
export default SupportAccordion