import React from "react";
import "./ProductCard.css";

const ProductCard = ({ product, onEdit, onDelete, isAdmin }) => {
  return (
    <div className="product-card">
      <div className="product-card-header">
        <h4>{product.name}</h4>
        <span className="price">${Number(product.price).toFixed(2)}</span>
      </div>
      <p className="description">{product.description}</p>
      <div className="product-card-footer">
        <span
          className={`quantity ${product.quantity === 0 ? "out-of-stock" : ""}`}
        >
          {product.quantity > 0
            ? `${product.quantity} in stock`
            : "Out of stock"}
        </span>
        {isAdmin ? (
          <div className="actions">
            <button
              className="btn-icon edit"
              onClick={() => onEdit(product)}
              title="Edit"
            >
              Edit
            </button>
            <button
              className="btn-icon delete"
              onClick={() => onDelete(product.id)}
              title="Delete"
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ProductCard;
