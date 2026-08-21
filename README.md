# AgentPay

A beginner-built shopping assistant MVP that helps users discover suitable products, select one, and complete a clearly labelled simulated checkout.

## Problem

Shopping often involves searching across many products, comparing options, checking a budget, and then moving to payment. AgentPay demonstrates a simple flow that brings these steps together.

## Current MVP flow

1. User describes what they want to buy.
2. AgentPay recommends matching demo products.
3. Products above the stated budget are filtered out.
4. User selects a product.
5. User proceeds through a simulated payment confirmation.

## What is implemented

- Product recommendation demo using a local dummy catalogue
- Budget filtering, for example: “headphones under ₹3,000”
- Product-selection screen
- Simulated checkout confirmation
- Responsive browser-based frontend

## Important transparency note

This MVP currently uses rule-based recommendation logic and dummy products.

The payment screen is a simulated checkout only:
- No Razorpay integration is implemented yet.
- No real payment is processed.
- No user payment data is collected.

## Tech stack

- HTML
- CSS
- JavaScript
- Vite
- Node.js

## Run locally

```bash
npm.cmd install
npm.cmd run dev