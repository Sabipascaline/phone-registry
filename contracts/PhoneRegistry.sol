// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Ownership registry for second-hand phones
contract PhoneRegistry {
    struct Phone {
        address owner;
        bool isStolen;
    }

    address public admin;                                // whoever deployed the contract
    mapping(address => bool) public isDealer;            // shops allowed to register phones
    mapping(bytes32 => Phone) private phones;            // key = hash of the IMEI

    event DealerUpdated(address indexed dealer, bool allowed);
    event PhoneRegistered(bytes32 indexed imeiHash, address indexed owner);
    event OwnershipTransferred(bytes32 indexed imeiHash, address indexed from, address indexed to);
    event StolenStatusChanged(bytes32 indexed imeiHash, bool isStolen);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyOwnerOf(bytes32 imeiHash) {
        require(phones[imeiHash].owner == msg.sender, "Not the phone owner");
        _;
    }

    function setDealer(address dealer, bool allowed) external {
        require(msg.sender == admin, "Only admin");
        isDealer[dealer] = allowed;
        emit DealerUpdated(dealer, allowed);
    }

    function registerPhone(bytes32 imeiHash, address owner) external {
        require(isDealer[msg.sender], "Only dealers");
        require(owner != address(0), "Invalid owner");
        require(phones[imeiHash].owner == address(0), "Already registered");
        phones[imeiHash] = Phone(owner, false);
        emit PhoneRegistered(imeiHash, owner);
    }

    function transferPhone(bytes32 imeiHash, address newOwner) external onlyOwnerOf(imeiHash) {
        require(!phones[imeiHash].isStolen, "Phone reported stolen");
        require(newOwner != address(0) && newOwner != msg.sender, "Invalid new owner");
        phones[imeiHash].owner = newOwner;
        emit OwnershipTransferred(imeiHash, msg.sender, newOwner);
    }

    function setStolen(bytes32 imeiHash, bool stolen) external onlyOwnerOf(imeiHash) {
        phones[imeiHash].isStolen = stolen;
        emit StolenStatusChanged(imeiHash, stolen);
    }

    function getPhone(bytes32 imeiHash) external view returns (address owner, bool isStolen) {
        Phone memory p = phones[imeiHash];
        return (p.owner, p.isStolen);
    }
}