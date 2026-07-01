import React from 'react';
export default function ServiceList({ services = [] }) {
  if (!services.length) return <p className="muted">No services added yet.</p>;
  return <div className="service-list">{services.map((service, index) => <div key={service.id || index} className="service-item"><strong>{service.title}</strong><p className="muted">{service.description}</p>{service.price && <span className="price">INR {service.price}</span>}</div>)}</div>;
}
