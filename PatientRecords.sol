
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract PatientRecords {

    address public owner;
    uint256 public nextPatientId = 1;

    struct Patient {
        uint256 id;
        string firstName;
        string lastName;
        string phone;
        string email;
        string[] documentCIDs;
        bool exists;
    }

    mapping(uint256 => Patient) private patients;

    event PatientAdded(
        uint256 indexed patientId,
        string firstName,
        string lastName
    );

    event DocumentAdded(
        uint256 indexed patientId,
        string cid
    );

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    function addPatient(
        string calldata _firstName,
        string calldata _lastName,
        string calldata _phone,
        string calldata _email
    ) external onlyOwner returns (uint256) {

        uint256 patientId = nextPatientId++;

        Patient storage p = patients[patientId];

        p.id = patientId;
        p.firstName = _firstName;
        p.lastName = _lastName;
        p.phone = _phone;
        p.email = _email;
        p.exists = true;

        emit PatientAdded(
            patientId,
            _firstName,
            _lastName
        );

        return patientId;
    }

    function addDocument(
        uint256 _patientId,
        string calldata _cid
    ) external onlyOwner {

        require(
            patients[_patientId].exists,
            "Patient does not exist"
        );

        require(
            bytes(_cid).length > 0,
            "CID cannot be empty"
        );

        patients[_patientId].documentCIDs.push(_cid);

        emit DocumentAdded(_patientId, _cid);
    }

    function getPatient(
        uint256 _patientId
    )
        external
        view
        returns (
            uint256 id,
            string memory firstName,
            string memory lastName,
            string memory phone,
            string memory email
        )
    {
        require(
            patients[_patientId].exists,
            "Patient does not exist"
        );

        Patient storage p = patients[_patientId];

        return (
            p.id,
            p.firstName,
            p.lastName,
            p.phone,
            p.email
        );
    }

    function getDocumentCIDs(
        uint256 _patientId
    ) external view returns (string[] memory) {

        require(
            patients[_patientId].exists,
            "Patient does not exist"
        );

        return patients[_patientId].documentCIDs;
    }

    function getPatientCount()
        external
        view
        returns (uint256)
    {
        return nextPatientId - 1;
    }
}
