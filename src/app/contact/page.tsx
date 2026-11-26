import React from 'react';

export default function ContactPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white p-8">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">যোগাযোগ</h1>
      <p className="mb-2 text-lg text-gray-700">যেকোনো প্রশ্নের জন্য নিচের WhatsApp নম্বরে লিখে পারেন:</p>
      <a
        href="https://wa.me/8801610620034"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
      >
        WhatsApp: 01610-620034
      </a>
      <a
        href="https://www.facebook.com/share/1GProTfeYW/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        Facebook Page
      </a>
    </main>
  );
}
