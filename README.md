# online-service-booking

Case Study ID: ITG-DEVOPS-006 (ITG-006)
**1. Business Scenario**
ITTechGenie provides IT consulting, technical training, system troubleshooting, and software installation assistance.
Customers currently request services by calling the support team or sending emails. The administration team
manually records booking dates, service types, and customer information. As demand grows, duplicate bookings
and missed appointments have become common.
Management has requested an Online Service Booking Portal where customers can request available IT service
appointments and track their booking status.
You have joined ITTechGenie as a Junior Cloud and DevOps Engineer. Your team must develop the application using
OpenAI-assisted vibe coding and automate deployment to AWS using Terraform, GitHub Actions, Apache, and
Nginx.

**3. Project Requirements**
   
A. Application Development
1. Develop a responsive Online Service Booking Portal using OpenAI-assisted vibe coding.
2. Display available IT services and their descriptions.
3. Provide a booking form with customer name, contact information, service type, preferred date, and appointment
time.
4. Generate a unique booking reference ID for each submission.
5. Display submitted service bookings in a dashboard.
6. Support Pending, Confirmed, Completed, and Cancelled booking statuses.
7. Prevent duplicate active bookings for the same service, date, and appointment slot within the prototype.
8. Provide functionality to update or cancel a booking.
9. Display upcoming and completed booking summaries.
10. Preserve booking data after browser refresh using browser-based storage and validate inputs.


B. Source Code Management
11. Maintain the complete application source code in a GitHub repository.
12. Maintain meaningful commits and version history.
13. Use feature branches and pull requests for application enhancements.
14. Merge reviewed and approved changes into the main branch.


**Online Service Booking Portal**
Maximum Marks: 100
C. CI/CD Automation
16. Establish an automated CI/CD pipeline using GitHub Actions.
17. Trigger automated validation and testing whenever new code is pushed.
18. Prevent deployment when mandatory automated tests fail.
19. Automatically deploy approved changes from the main branch to AWS EC2.
20. Ensure deployment does not require manual file copying.


**D. Application Testing**
21. Include automated tests to validate required application files and components.
22. Validate booking creation, duplicate active slots, status changes, cancellation, input validation, and browser-based
persistence.
23. Demonstrate successful and failed test executions.
24. Ensure failed tests block the deployment process.


**E. AWS Infrastructure Provisioning**
25. Provision AWS infrastructure using Terraform in Mumbai (ap-south-1).
26. Create a VPC, public subnet, Internet Gateway, route table, and security group.
27. Provision an Amazon Linux EC2 instance to host the application.
28. Configure appropriate IAM permissions and AWS Systems Manager access for secure automated deployment.
29. Create and manage EC2 infrastructure using Terraform rather than manual provisioning.


**F. Web Server Configuration**
30. Install and configure Apache HTTP Server to host the application.
31. Configure Nginx as the public-facing reverse proxy for Apache.
32. Make the portal accessible through the EC2 public IP address using HTTP.
33. Verify that Apache and Nginx services are running correctly.


**G. Application Release and Recovery**
34. Successfully deploy the initial application version (v1.0).
35. Release v1.1 with an enhanced appointment summary through the GitHub CI/CD pipeline.
36. Demonstrate automatic deployment of the updated version to EC2.
37. Demonstrate a faulty application release.
38. Restore the previous working application version through rollback.
39. Verify that the application remains accessible after recovery.


**3. Final Submission Requirements**
No. Deliverable Expected submission
1 Working application Functional Online Service Booking Portal
2 OpenAI development evidence Prompts and generated application evidence
3 GitHub repository Repository URL containing complete source code
4 Version control Commit history, branch, and pull request evidence
5 CI/CD pipeline GitHub Actions YAML and successful execution logs
6 Testing Automated test results and failure demonstration
7 Terraform Terraform files and successful provisioning evidence
8 AWS infrastructure EC2, network, IAM, and security configuration evidence
9 Apache and Nginx Web server configuration and verification evidence
10 Application deployment Public URL and successful v1.0/v1.1 deployment evidence
11 Rollback Failed release and successful recovery evidence
12 Project documentation README, architecture diagram, and final demonstration


**4. Assessment Rubrics**
No. Assessment criteria Marks
1 Project understanding and architecture 10
2 OpenAI-assisted application development 15
3 Git and GitHub source code management 10
4 CI/CD pipeline automation 15
5 Automated testing and failure handling 15
6 Terraform and AWS EC2 provisioning 15
7 Apache and Nginx configuration 10
8 Application deployment, rollback, and demonstration 10
TOTAL 100


**5. Final Acceptance Criteria**
• A functional portal that creates, tracks, updates, and cancels service bookings.
• Prevention of duplicate active appointment slots within the prototype records.
• Application source code maintained in GitHub.
• Automated testing and CI/CD execution, with deployment blocked when tests fail.
• AWS infrastructure provisioned using Terraform; hosting through Apache and Nginx.
• Successful automatic deployment of an application update.
• Successful rollback after a faulty release and complete project documentation.


Project scope: OpenAI, vibe coding, Git, GitHub, GitHub Actions, testing, Terraform, AWS EC2, IAM, Systems Manager,
Apache, and Nginx.
Excluded: Cloud billing, cost analysis, databases, Kubernetes, and technologies outside the defined project scope.


now your work is give a instruction to make this project
