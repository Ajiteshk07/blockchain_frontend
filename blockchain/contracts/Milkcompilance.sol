// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MilkCompliance {
    struct Batch {
        uint id;
        string origin;
        uint temp;
        bool compliant;
    }

    mapping(uint => Batch) public batches;

    function addBatch(uint id, string memory origin, uint temp) public {
        require(batches[id].id == 0, "Batch ID exists");
        require(temp <= 5, "Temperature too high");
        batches[id] = Batch(id, origin, temp, true);
    }

    function getBatch(uint id) public view returns(Batch memory) {
        return batches[id];
    }
}
