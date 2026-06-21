import { gql } from '@apollo/client';

export const CREATE_TRANSACTION = gql`
  mutation CreateTransaction($description: String!, $amount: Float!, $type: String!, $category: String!, $paymentMethod: String!, $notes: String) {
    createTransaction(description: $description, amount: $amount, type: $type, category: $category, paymentMethod: $paymentMethod, notes: $notes) {
      id description amount type category date
    }
  }
`;

export const DELETE_TRANSACTION = gql`
  mutation DeleteTransaction($id: ID!) { deleteTransaction(id: $id) }
`;

export const CREATE_GOAL = gql`
  mutation CreateGoal($name: String!, $targetAmount: Float!, $icon: String!, $color: String!) {
    createGoal(name: $name, targetAmount: $targetAmount, icon: $icon, color: $color) {
      id name targetAmount currentAmount icon color
    }
  }
`;

export const UPDATE_GOAL_AMOUNT = gql`
  mutation UpdateGoalAmount($id: ID!, $currentAmount: Float!) {
    updateGoalAmount(id: $id, currentAmount: $currentAmount) { id currentAmount }
  }
`;

export const DELETE_GOAL = gql`
  mutation DeleteGoal($id: ID!) { deleteGoal(id: $id) }
`;

export const CREATE_INVESTMENT = gql`
  mutation CreateInvestment($name: String!, $type: String!, $amount: Float!, $currentValue: Float!, $profitability: Float!) {
    createInvestment(name: $name, type: $type, amount: $amount, currentValue: $currentValue, profitability: $profitability) {
      id name type amount currentValue profitability
    }
  }
`;

export const UPDATE_INVESTMENT = gql`
  mutation UpdateInvestment($id: ID!, $currentValue: Float!, $profitability: Float!) {
    updateInvestment(id: $id, currentValue: $currentValue, profitability: $profitability) { id currentValue profitability }
  }
`;

export const DELETE_INVESTMENT = gql`
  mutation DeleteInvestment($id: ID!) { deleteInvestment(id: $id) }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($name: String!, $email: String!) {
    updateProfile(name: $name, email: $email) { id name email avatar }
  }
`;

export const UPDATE_AVATAR = gql`
  mutation UpdateAvatar($avatar: String!) {
    updateAvatar(avatar: $avatar) { id avatar }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($currentPassword: String!, $newPassword: String!) {
    changePassword(currentPassword: $currentPassword, newPassword: $newPassword)
  }
`;

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) }
`;

export const REGISTER = gql`
  mutation Register($email: String!, $password: String!, $name: String!) {
    register(email: $email, password: $password, name: $name) { id name email role }
  }
`;
