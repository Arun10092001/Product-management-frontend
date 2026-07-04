import React from "react";
import ProductCard from "./ProductCard";
import "./ProductList.css";

const ProductList = ({ products, onEdit, onDelete, isLoading, isAdmin }) => {
  if (isLoading) {
    return <div className="product-list empty">Loading products...</div>;
  }

  if (!products || products.length === 0) {
    return (
      <div className="product-list empty">No products found. Add some!</div>
    );
  }

  return (
    <div className="product-list">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onEdit={onEdit}
          onDelete={onDelete}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
};

export default ProductList;
