// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";

contract ProductVerifier is Ownable {
    struct Product {
        bytes32 ecoHash;
        uint256 timestamp;
    }

    mapping(string => Product) private products;

    event ProductRegistered(string indexed productId, bytes32 ecoHash, uint256 timestamp);

    constructor() Ownable(msg.sender) {}

    function addProductHash(string calldata productId, bytes32 ecoHash) external onlyOwner {
        require(products[productId].timestamp == 0, "Product already registered");
        products[productId] = Product({ecoHash: ecoHash, timestamp: block.timestamp});
        emit ProductRegistered(productId, ecoHash, block.timestamp);
    }

    function verifyProduct(string calldata productId) external view returns (bytes32 ecoHash, uint256 timestamp) {
        Product memory product = products[productId];
        require(product.timestamp != 0, "Product not found");
        return (product.ecoHash, product.timestamp);
    }
} 