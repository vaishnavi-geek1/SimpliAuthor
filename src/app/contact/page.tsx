import React from "react";
import { AppFooter } from "@/components/course-forge/footer";
import { AppHeader } from "@/components/course-forge/header";
import { Phone, Mail, MapPin } from "lucide-react";

const ContactUsPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col flex-grow">
        <div className="flex-grow flex items-center justify-center">
          <div className="max-w-6xl w-full bg-white rounded-3xl shadow-xl p-8 md:p-12 lg:p-16 text-center">
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl mb-4">
              Contact Information
            </h1>
            <p className="text-lg text-gray-500 mb-12">
              We&apos;re here to help. Reach out to us through any of the following ways.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Phone Card */}
              <div className="border border-gray-100 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
                    <Phone className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">Phone</h3>
                <p className="text-sm text-gray-500 mb-4">Toll-free</p>
                <p className="text-lg font-medium text-blue-600">
                  <a href="tel:+16122237020">+1 612-223-7020</a>
                </p>
              </div>

              {/* Email Card */}
              <div className="border border-gray-100 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center">
                    <Mail className="h-8 w-8 text-purple-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">Email</h3>
                <p className="text-sm text-gray-500 mb-4">Support</p>
                <p className="text-lg font-medium text-blue-600 break-words">
                  <a href="mailto:customerservice@mundrisoft.com">
                    customerservice@mundrisoft.com
                  </a>
                </p>
              </div>

              {/* Address Card */}
              <div className="border border-gray-100 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
                    <MapPin className="h-8 w-8 text-green-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">Address</h3>
                <p className="text-sm text-gray-500 mb-4">Head Office</p>
                <address className="text-gray-600 not-italic leading-relaxed">
                  400 N Ashley Dr #1800,
                  <br />
                  Tampa, FL 33602,
                  <br />
                  USA
                </address>
              </div>
            </div>
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default ContactUsPage;