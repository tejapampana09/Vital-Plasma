import React from 'react';

const DonationResponse = ({ response }) => {
  return (
    <div className="donation-response">
      <p><strong>{response.donorId?.fullName}</strong> - {response.status}</p>
      <p>{response.donorId?.phone}</p>
    </div>
  );
};

export default DonationResponse;
